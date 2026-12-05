export function ErrorState({ error }) {
  return (
    <div className="alert alert-danger" role="alert">
      No se pudieron cargar los datos: {error.message}
    </div>
  )
}
