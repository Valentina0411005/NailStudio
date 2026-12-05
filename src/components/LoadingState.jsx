export function LoadingState({ label = 'Cargando...' }) {
  return (
    <div className="studio-loading-state" role="status">
      <span className="spinner-border spinner-border-sm" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}
