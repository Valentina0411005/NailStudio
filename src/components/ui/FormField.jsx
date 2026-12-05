export function FormField({
  id,
  label,
  helpText,
  error,
  className = '',
  ...inputProps
}) {
  const helpId = helpText ? `${id}-help` : undefined
  const errorId = error ? `${id}-error` : undefined

  return (
    <div className={`studio-form-field ${className}`.trim()}>
      <label className="form-label" htmlFor={id}>
        {label}
      </label>
      <input
        className={`form-control${error ? ' is-invalid' : ''}`}
        id={id}
        aria-describedby={[helpId, errorId].filter(Boolean).join(' ') || undefined}
        aria-invalid={Boolean(error)}
        {...inputProps}
      />
      {helpText && <div className="form-text" id={helpId}>{helpText}</div>}
      {error && <div className="invalid-feedback d-block" id={errorId}>{error}</div>}
    </div>
  )
}
