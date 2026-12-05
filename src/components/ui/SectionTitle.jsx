export function SectionTitle({
  eyebrow,
  title,
  description,
  align = 'start',
  as: Heading = 'h2',
}) {
  return (
    <header className={`section-title section-title-${align}`}>
      {eyebrow && <p className="section-eyebrow">{eyebrow}</p>}
      <Heading>{title}</Heading>
      {description && <p className="section-description">{description}</p>}
    </header>
  )
}
