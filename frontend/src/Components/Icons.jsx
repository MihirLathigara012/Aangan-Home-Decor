/**
 * Aangan Home Decor architectural arch emblem paired with editorial typography.
 */
export function BrandLogo({ variant = 'dark', compact = false }) {
  const isLight = variant === 'light'

  return (
    <span className="inline-flex items-center gap-3 select-none">
      <svg
        width={compact ? 34 : 40}
        height={compact ? 34 : 40}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="40"
          height="40"
          rx="10"
          fill={isLight ? '#6B4632' : '#3E2A20'}
        />
        <path
          d="M11 30.5V18.5a9 9 0 0 1 18 0v12"
          stroke="#F7F3EC"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M16 30.5V21.5a4 4 0 0 1 8 0v9"
          stroke="#C98F6B"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <circle cx="20" cy="13.5" r="1.8" fill="#B7855A" />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`font-serif font-semibold tracking-tight ${
            compact ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl'
          } ${isLight ? 'text-[#F7F3EC]' : 'text-[#302923]'}`}
        >
          Aangan
        </span>
        <span
          className={`mt-1 text-[10px] font-medium uppercase tracking-[0.24em] ${
            isLight ? 'text-[#D8C5B2]' : 'text-[#8A6246]'
          }`}
        >
          Home Decor
        </span>
      </span>
    </span>
  )
}

export function SearchIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  )
}

export function HeartIcon({ filled = false, className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20.5s-7.5-4.7-9.5-9.2C1.2 8.2 3 4.8 6.4 4.5c2-.2 3.8.9 5.6 2.8 1.8-1.9 3.6-3 5.6-2.8 3.4.3 5.2 3.7 3.9 6.8-2 4.5-9.5 9.2-9.5 9.2Z" />
    </svg>
  )
}

export function UserIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </svg>
  )
}

export function BagIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 8h12l1 12H5L6 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  )
}

export function MenuIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  )
}

export function CloseIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  )
}

export function ChevronDownIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

export function ArrowRightIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

export function SocialIcon({ name, className = 'h-4 w-4' }) {
  if (name === 'instagram') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect width="18" height="18" x="3" y="3" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
      </svg>
    )
  }
  if (name === 'pinterest') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M10.5 18.5 12 12m0 0c-.8 0-2-.6-2-2.2 0-1.9 1.5-3.3 3.3-3.3 1.7 0 2.9 1.2 2.9 2.9 0 2-1.1 3.6-2.7 3.6-.6 0-1.2-.3-1.5-1Z" />
      </svg>
    )
  }
  if (name === 'facebook') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 3h-3a4 4 0 0 0-4 4v3H5v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h3V3Z" />
      </svg>
    )
  }
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="18" height="13" x="3" y="5.5" rx="3.5" />
      <path d="m10 9.5 5 2.5-5 2.5v-5Z" fill="currentColor" />
    </svg>
  )
}
