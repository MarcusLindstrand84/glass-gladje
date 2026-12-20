export function PhoneIcon({
  className = '',
  strokeWidth = 1.6,
}: {
  className?: string
  strokeWidth?: number
}) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M8.5 4.5c.4-1 1.4-1.5 2.4-1.3l1.2.3c.9.2 1.5 1 1.5 1.9v1.6c0 .8-.5 1.5-1.2 1.8l-1 .4a12.5 12.5 0 0 0 5.4 5.4l.4-1c.3-.7 1-1.2 1.8-1.2h1.6c.9 0 1.7.6 1.9 1.5l.3 1.2c.2 1-.3 2-1.3 2.4A15.5 15.5 0 0 1 4.5 6.8c.4-1 1.4-1.5 2.4-1.3l1.6.3Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function CloseIcon({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}
