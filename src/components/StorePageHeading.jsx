import { Breadcrumbs } from './ui/Breadcrumbs.jsx'
import { SectionTitle } from './ui/SectionTitle.jsx'

export function StorePageHeading({ eyebrow, title, description, parentItems = [] }) {
  return (
    <header className="store-page-heading">
      <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, ...parentItems, { label: title }]} />
      <SectionTitle as="h1" eyebrow={eyebrow} title={title} description={description} />
    </header>
  )
}
