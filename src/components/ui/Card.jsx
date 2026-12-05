export function Card({ as: Element = 'article', className = '', children, ...props }) {
  return (
    <Element className={`studio-card ${className}`.trim()} {...props}>
      {children}
    </Element>
  )
}
