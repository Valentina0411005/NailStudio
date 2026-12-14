export function getPostLoginDestination(from) {
  if (
    typeof from?.pathname !== 'string'
    || !from.pathname.startsWith('/')
    || from.pathname.startsWith('//')
  ) {
    return '/account/profile'
  }

  return {
    pathname: from.pathname,
    search: from.search || '',
    hash: from.hash || '',
  }
}
