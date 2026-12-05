export function Form({ className = '', children, ...props }) {
  return (
    <form className={`studio-form ${className}`.trim()} {...props}>
      {children}
    </form>
  )
}
