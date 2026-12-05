export function StatusBadge({ children, variant = 'rose' }) {
  return <span className={`status-badge status-badge-${variant}`}>{children}</span>
}
