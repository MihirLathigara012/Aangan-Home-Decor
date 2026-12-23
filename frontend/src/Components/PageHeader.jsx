import AppLink from './AppLink'

/**
 * Shared warm editorial page header banner for dedicated inner pages.
 */
function PageHeader({ eyebrow, title, description, breadcrumbs = [], rightSlot = null }) {
  return (
    <section className="border-b border-[#E3D8CB] bg-gradient-to-b from-[#ECE2D5] to-[#E8DED1]/60 py-11 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {breadcrumbs.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex flex-wrap items-center gap-2 text-xs text-[#68594E]"
          >
            {breadcrumbs.map((crumb, idx) => (
              <span key={crumb.label} className="inline-flex items-center gap-2">
                {idx > 0 && <span aria-hidden="true">/</span>}
                {crumb.to ? (
                  <AppLink
                    to={crumb.to}
                    className="transition-colors hover:text-[#2C241E]"
                  >
                    {crumb.label}
                  </AppLink>
                ) : (
                  <span className="font-medium text-[#2C241E]">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}

        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            {eyebrow && (
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8A6246]">
                {eyebrow}
              </p>
            )}
            <h1 className="mt-2 max-w-3xl font-serif text-3xl font-semibold tracking-tight text-[#2C241E] sm:text-5xl">
              {title}
            </h1>
            {description && (
              <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-[#68594E] sm:text-base">
                {description}
              </p>
            )}
          </div>
          {rightSlot && <div className="shrink-0">{rightSlot}</div>}
        </div>
      </div>
    </section>
  )
}

export default PageHeader
