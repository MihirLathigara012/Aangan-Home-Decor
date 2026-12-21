import AppLink from './AppLink'

/**
 * Shared warm editorial page header banner for dedicated inner pages.
 */
function PageHeader({ eyebrow, title, description, breadcrumbs = [] }) {
  return (
    <section className="border-b border-[#E3D8CB] bg-[#E8DED1]/75 py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-xs text-[#68594E]">
            {breadcrumbs.map((crumb, idx) => (
              <span key={crumb.label} className="inline-flex items-center gap-2">
                {idx > 0 && <span aria-hidden="true">/</span>}
                {crumb.to ? (
                  <AppLink
                    to={crumb.to}
                    className="transition-colors hover:text-[#302923]"
                  >
                    {crumb.label}
                  </AppLink>
                ) : (
                  <span className="font-medium text-[#302923]">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}

        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#8A6246]">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-2.5 max-w-3xl font-serif text-3xl font-semibold tracking-tight text-[#302923] sm:text-5xl">
          {title}
        </h1>
        {description && (
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#68594E] sm:text-lg">
            {description}
          </p>
        )}
      </div>
    </section>
  )
}

export default PageHeader
