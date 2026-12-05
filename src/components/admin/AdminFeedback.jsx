import { Alert } from '../ui/Alert.jsx'
import { ErrorState } from '../ErrorState.jsx'
import { LoadingState } from '../LoadingState.jsx'

export function AdminFeedback({ isLoading, error, actionError, children }) {
  if (isLoading) return <LoadingState label="Cargando datos de demostración..." />
  if (error) return <ErrorState error={error} />

  return (
    <>
      {actionError && <Alert variant="danger">{actionError}</Alert>}
      {children}
    </>
  )
}
