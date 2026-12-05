import { Alert } from './ui/Alert.jsx'

export function ErrorState({ error }) {
  return (
    <Alert variant="danger">
      No se pudieron cargar los datos: {error.message}
    </Alert>
  )
}
