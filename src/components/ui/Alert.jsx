export function Alert({ variant = 'info', className = '', children, ...props }) {
  return (
    <div
      className={`alert alert-${variant} studio-alert ${className}`.trim()}
      role={variant === 'danger' ? 'alert' : 'status'}
      {...props}
    >
      {children}
    </div>
  )
}
