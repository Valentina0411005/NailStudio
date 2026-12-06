import { useEffect, useRef, useState } from 'react'
import { Alert } from './ui/Alert.jsx'
import { Button } from './ui/Button.jsx'
import { apiConfig } from '../services/apiConfig.js'
import { loadGoogleIdentityServices } from '../services/googleIdentityServices.js'

export function GoogleAuthButton({
  clientId = apiConfig.googleClientId,
  disabled = false,
  isSubmitting = false,
  label,
  onCredential,
  providerText = 'signin_with',
}) {
  const googleButtonContainer = useRef(null)
  const onCredentialRef = useRef(onCredential)
  const [providerLoad, setProviderLoad] = useState(() => ({
    clientId,
    status: clientId ? 'loading' : 'unconfigured',
  }))
  const [providerFailure, setProviderFailure] = useState({ clientId: null, message: '' })
  const [retryCount, setRetryCount] = useState(0)
  const providerState = !clientId
    ? 'unconfigured'
    : providerLoad.clientId === clientId
      ? providerLoad.status
      : 'loading'
  const providerError = providerFailure.clientId === clientId ? providerFailure.message : ''

  useEffect(() => {
    onCredentialRef.current = onCredential
  }, [onCredential])

  useEffect(() => {
    if (!clientId) return undefined

    let active = true
    const buttonContainer = googleButtonContainer.current
    loadGoogleIdentityServices()
      .then((identity) => {
        if (!active || !buttonContainer) return

        identity.initialize({
          client_id: clientId,
          auto_select: false,
          context: providerText === 'signup_with' ? 'signup' : 'signin',
          callback: (response) => {
            if (!response?.credential) {
              setProviderFailure({
                clientId,
                message: 'Google no devolvió una respuesta de autenticación.',
              })
              return
            }
            onCredentialRef.current(response)
          },
        })
        identity.renderButton(buttonContainer, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: providerText,
          shape: 'pill',
          width: 300,
          locale: 'es',
        })
        setProviderLoad({ clientId, status: 'ready' })
      })
      .catch((error) => {
        if (!active) return
        setProviderFailure({ clientId, message: error.message })
        setProviderLoad({ clientId, status: 'error' })
      })

    return () => {
      active = false
      buttonContainer?.replaceChildren()
    }
  }, [clientId, providerText, retryCount])

  function handleFallbackClick() {
    setProviderFailure({ clientId, message: '' })
    if (!clientId) {
      setProviderFailure({
        clientId,
        message: 'Configura VITE_GOOGLE_CLIENT_ID para abrir el selector de cuentas.',
      })
      return
    }
    setProviderLoad({ clientId, status: 'loading' })
    setRetryCount((current) => current + 1)
  }

  const showGoogleButton = providerState === 'ready' && !disabled && !isSubmitting

  return (
    <>
      <div className="google-auth-divider" aria-hidden="true">
        <span>o continuar con</span>
      </div>
      <div className="google-auth-control">
        <div
          aria-label={label}
          className="google-auth-provider-button"
          hidden={!showGoogleButton}
          ref={googleButtonContainer}
        />
        {!showGoogleButton && (
          <Button
            aria-busy={providerState === 'loading' || isSubmitting}
            className="google-auth-button"
            disabled={disabled || isSubmitting || providerState === 'loading'}
            onClick={handleFallbackClick}
            type="button"
            variant="outline-brand"
          >
            {isSubmitting
              ? 'Enviando respuesta…'
              : providerState === 'loading'
                ? 'Conectando con Google…'
                : label}
          </Button>
        )}
        {providerError && <Alert variant="warning">{providerError}</Alert>}
      </div>
    </>
  )
}
