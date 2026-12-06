let googleIdentityServicesPromise

export function loadGoogleIdentityServices() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('Google Identity Services solo está disponible en el navegador.'))
  }

  const identity = window.google?.accounts?.id
  if (identity) return Promise.resolve(identity)

  if (!googleIdentityServicesPromise) {
    googleIdentityServicesPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.async = true
      script.defer = true
      script.src = 'https://accounts.google.com/gsi/client'
      script.dataset.googleIdentityServices = 'true'
      script.addEventListener('load', () => {
        const loadedIdentity = window.google?.accounts?.id
        if (loadedIdentity) resolve(loadedIdentity)
        else reject(new Error('Google Identity Services no está disponible.'))
      }, { once: true })
      script.addEventListener('error', () => {
        script.remove()
        reject(new Error('No fue posible cargar el acceso de Google.'))
      }, { once: true })
      document.head.append(script)
    }).catch((error) => {
      googleIdentityServicesPromise = null
      throw error
    })
  }

  return googleIdentityServicesPromise
}
