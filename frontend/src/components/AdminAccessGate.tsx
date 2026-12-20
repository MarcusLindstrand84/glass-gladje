import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'

type Props = {
  loginMessage: string
  deniedMessage: string
  children: ReactNode
}

export function AdminAccessGate({ loginMessage, deniedMessage, children }: Props) {
  const { user, isAdmin } = useAuth()

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p>{loginMessage}</p>
        <Link to="/logga-in" className="mt-4 inline-block text-soft-brown underline">
          Logga in
        </Link>
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p>{deniedMessage}</p>
      </div>
    )
  }

  return children
}
