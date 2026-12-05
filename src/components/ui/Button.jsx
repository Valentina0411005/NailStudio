export function Button({
  variant = 'brand',
  className = '',
  type = 'button',
  children,
  ...props
}) {
  return (
    <button
      className={`btn btn-${variant} studio-button ${className}`.trim()}
      type={type}
      {...props}
    >
      {children}
    </button>
  )
}
