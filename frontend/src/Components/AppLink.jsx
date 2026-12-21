import { navigate, toHashHref } from '../utils/routeUtils'

/**
 * Accessible route navigation link supporting hash-based SPA routing.
 */
function AppLink({ to, onClick, children, ...rest }) {
  const href = toHashHref(to)

  const handleClick = (event) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return
    }
    event.preventDefault()
    if (onClick) onClick(event)
    navigate(to)
  }

  return (
    <a href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  )
}

export default AppLink
