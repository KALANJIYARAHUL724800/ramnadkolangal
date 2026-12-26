export function KolamEmblem({ className = '', size = 36 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="29" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.45" />
      <path
        d="M32 6C35 16 39 20 49 21C41 27 40 32 46 41C37 39 32 43 32 58C32 43 27 39 18 41C24 32 23 27 15 21C25 20 29 16 32 6Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M32 14C35 22 42 29 50 32C42 35 35 42 32 50C29 42 22 35 14 32C22 29 29 22 32 14Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="32" r="4.5" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="32" cy="11" r="1.4" fill="currentColor" />
      <circle cx="32" cy="53" r="1.4" fill="currentColor" />
      <circle cx="11" cy="32" r="1.4" fill="currentColor" />
      <circle cx="53" cy="32" r="1.4" fill="currentColor" />
    </svg>
  )
}

export function TempleDivider({ className = '' }) {
  return (
    <div className={`temple-divider ${className}`} aria-hidden="true">
      <span className="temple-divider-line" />
      <svg width="88" height="24" viewBox="0 0 88 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M4 12H24M64 12H84M44 3L53 12L44 21L35 12L44 3Z"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <circle cx="44" cy="12" r="2.3" fill="currentColor" />
        <circle cx="29" cy="12" r="1.4" fill="currentColor" />
        <circle cx="59" cy="12" r="1.4" fill="currentColor" />
      </svg>
      <span className="temple-divider-line" />
    </div>
  )
}
