import AppLink from './AppLink'
import { BrandLogo } from './Icons'
import { ArrowLeft, LogOut, ShieldAlert } from 'lucide-react'

/**
 * Dedicated workspace chrome for Seller Studio (/seller) and Admin Console (/admin).
 * Completely separated from the Customer shopping navigation.
 */
export function PortalWorkspaceLayout({
  portalTitle,
  portalBadge,
  user,
  onLogout,
  navItems,
  activeNavId,
  onSelectNav,
  extraFooterLink,
  children,
}) {
  return (
    <div className="min-h-screen bg-[#F7F3EC] text-[#2C241E]">
      {/* Top Workspace Bar */}
      <header className="sticky top-0 z-40 border-b border-[#E3D8CB] bg-[#FBF9F5]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <AppLink to="/" aria-label="Aangan Storefront" className="shrink-0">
              <BrandLogo variant="dark" compact />
            </AppLink>
            <div className="hidden h-6 w-px bg-[#D4C3B0] sm:block" />
            <div className="hidden items-center gap-2 sm:flex">
              <span className="font-serif text-base font-semibold text-[#2C241E]">
                {portalTitle}
              </span>
              {portalBadge && (
                <span className="rounded-full border border-[#D4C3B0] bg-[#E8DED1] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#5E3C2A]">
                  {portalBadge}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <AppLink
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D4C3B0] bg-[#F7F3EC] px-3.5 py-1.5 text-xs font-medium text-[#2C241E] transition-colors hover:bg-[#E8DED1]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Storefront</span>
            </AppLink>

            {user && (
              <div className="flex items-center gap-2 rounded-full border border-[#E3D8CB] bg-[#F7F3EC] py-1 pl-3 pr-1.5">
                <span className="text-xs font-medium text-[#2C241E]">
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={onLogout}
                  title="Sign Out"
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#3E2A20] px-2.5 py-1 text-[11px] font-medium text-[#FBF9F5] transition-colors hover:bg-[#5E3C2A]"
                >
                  <LogOut className="h-3 w-3" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Workspace Body */}
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
        <aside className="lg:col-span-3">
          <div className="sticky top-24 space-y-4 rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-4">
            <div className="px-2 pt-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8A6246]">
                Workspace
              </p>
              <p className="mt-0.5 font-serif text-lg font-semibold text-[#2C241E]">
                {portalTitle}
              </p>
            </div>

            <nav aria-label={`${portalTitle} navigation`} className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon
                const active = activeNavId === item.id
                if (item.to) {
                  return (
                    <AppLink
                      key={item.id}
                      to={item.to}
                      className={`flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                        active
                          ? 'bg-[#5E3C2A] text-[#FBF9F5]'
                          : 'text-[#68594E] hover:bg-[#E8DED1]/70 hover:text-[#2C241E]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        {Icon && <Icon className="h-4 w-4 shrink-0" />}
                        <span>{item.label}</span>
                      </span>
                      {item.badge !== undefined && item.badge > 0 && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            active
                              ? 'bg-[#FBF9F5]/20 text-[#FBF9F5]'
                              : 'bg-[#E8DED1] text-[#5E3C2A]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </AppLink>
                  )
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectNav(item.id)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#5E3C2A] text-[#FBF9F5]'
                        : 'text-[#68594E] hover:bg-[#E8DED1]/70 hover:text-[#2C241E]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      {Icon && <Icon className="h-4 w-4 shrink-0" />}
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          active
                            ? 'bg-[#FBF9F5]/20 text-[#FBF9F5]'
                            : 'bg-[#E8DED1] text-[#5E3C2A]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                )
              })}
            </nav>

            {extraFooterLink && (
              <div className="border-t border-[#E3D8CB] pt-3">{extraFooterLink}</div>
            )}
          </div>
        </aside>

        <main className="min-w-0 lg:col-span-9">{children}</main>
      </div>
    </div>
  )
}

/**
 * Clean role-access blocked screen shown when a user visits a restricted workspace
 * without the required role (never exposes demo admin buttons).
 */
export function RestrictedAccessView({
  title = 'Access Restricted',
  message = 'You do not have permission to view this workspace.',
  currentRole,
  onLogout,
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F3EC] px-4 py-16">
      <div className="w-full max-w-md rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-8 text-center shadow-[0_24px_48px_-24px_rgba(44,36,30,0.2)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E3D8CB] bg-[#E8DED1] text-[#5E3C2A]">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-serif text-2xl font-semibold text-[#2C241E]">
          {title}
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#68594E]">{message}</p>
        {currentRole && (
          <p className="mt-2 text-xs text-[#8A6246]">
            Signed in with <span className="font-semibold capitalize">{currentRole}</span>{' '}
            access.
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <AppLink
            to="/"
            className="rounded-full bg-[#5E3C2A] px-6 py-2.5 text-xs font-semibold text-[#FBF9F5] hover:bg-[#3E2A20]"
          >
            Return to Storefront
          </AppLink>
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="cursor-pointer rounded-full border border-[#D4C3B0] bg-[#F7F3EC] px-5 py-2.5 text-xs font-semibold text-[#2C241E] hover:bg-[#E8DED1]"
            >
              Sign Out
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
