import AppLink from '../AppLink'
import { ArrowRight } from 'lucide-react'

const BUTTON_VARIANTS = {
  primary:
    'bg-[#5E3C2A] text-[#FBF9F5] hover:bg-[#3E2A20] border border-transparent shadow-[0_8px_20px_-10px_rgba(62,42,32,0.5)]',
  secondary:
    'bg-[#E8DED1] text-[#2C241E] hover:bg-[#DDD0C0] border border-[#D4C3B0]',
  outline:
    'bg-[#FBF9F5] text-[#2C241E] border border-[#D4C3B0] hover:border-[#8A6246] hover:bg-[#F2EBE0]',
  ghost:
    'bg-transparent text-[#68594E] hover:bg-[#E8DED1]/70 hover:text-[#2C241E] border border-transparent',
  brass:
    'bg-[#B7855A] text-[#2C241E] hover:bg-[#C98F6B] border border-transparent',
  danger:
    'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100',
}

const BUTTON_SIZES = {
  xs: 'px-3 py-1.5 text-xs',
  sm: 'px-4 py-2 text-xs',
  md: 'px-6 py-2.5 text-sm',
  lg: 'px-7 py-3.5 text-sm',
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-medium tracking-tight transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5E3C2A] disabled:pointer-events-none disabled:opacity-50 ${
        BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary
      } ${BUTTON_SIZES[size] || BUTTON_SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

const BADGE_VARIANTS = {
  neutral: 'border-[#E3D8CB] bg-[#F7F3EC] text-[#68594E]',
  warm: 'border-[#D4C3B0] bg-[#E8DED1] text-[#5E3C2A]',
  dark: 'border-transparent bg-[#3E2A20] text-[#FBF9F5]',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  warning: 'border-amber-200 bg-amber-50 text-amber-800',
  danger: 'border-red-200 bg-red-50 text-red-800',
}

export function Badge({ variant = 'warm', className = '', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-3 py-0.5 text-[11px] font-semibold tracking-wide ${
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.warm
      } ${className}`}
    >
      {children}
    </span>
  )
}

export function SurfaceCard({ className = '', children, ...props }) {
  return (
    <div
      className={`rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

export function StatCard({ label, value, hint, icon: Icon, badge }) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] p-5 transition-colors hover:border-[#D4C3B0]">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
          {label}
        </p>
        {Icon && (
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#E3D8CB] bg-[#F7F3EC] text-[#5E3C2A]">
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-2">
        <p className="font-serif text-2xl font-semibold tracking-tight text-[#2C241E] sm:text-3xl">
          {value}
        </p>
        {badge}
      </div>
      {hint && <p className="mt-1.5 text-xs text-[#68594E]">{hint}</p>}
    </div>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  actionLabel,
  actionTo,
  align = 'left',
}) {
  return (
    <div
      className={`flex flex-col gap-4 ${
        align === 'center'
          ? 'items-center text-center'
          : 'justify-between md:flex-row md:items-end'
      }`}
    >
      <div className={align === 'center' ? 'max-w-2xl' : 'max-w-2xl'}>
        {eyebrow && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8A6246]">
            {eyebrow}
          </p>
        )}
        <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#2C241E] sm:text-4xl">
          {title}
        </h2>
        {description && (
          <p className="mt-3 text-sm leading-relaxed text-[#68594E] sm:text-base">
            {description}
          </p>
        )}
      </div>
      {actionLabel && actionTo && (
        <AppLink
          to={actionTo}
          className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#5E3C2A] transition-colors hover:text-[#3E2A20]"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </AppLink>
      )}
    </div>
  )
}

export function AlertBanner({ type = 'info', message, onDismiss }) {
  if (!message) return null
  const styles =
    type === 'error'
      ? 'border-red-200 bg-red-50 text-red-800'
      : 'border-[#C98F6B]/60 bg-[#E8DED1] text-[#2C241E]'

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-medium sm:text-sm ${styles}`}
    >
      <span>{message}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 cursor-pointer text-xs font-semibold underline underline-offset-2 opacity-80 hover:opacity-100"
        >
          Dismiss
        </button>
      )}
    </div>
  )
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] px-6 py-12 text-center sm:px-10">
      {Icon && (
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E3D8CB] bg-[#F7F3EC] text-[#5E3C2A]">
          <Icon className="h-5 w-5" />
        </div>
      )}
      <h3 className="font-serif text-2xl font-semibold text-[#2C241E]">{title}</h3>
      {description && (
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#68594E]">
          {description}
        </p>
      )}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  )
}
