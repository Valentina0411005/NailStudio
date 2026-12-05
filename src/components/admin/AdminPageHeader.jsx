import { Breadcrumbs } from '../ui/Breadcrumbs.jsx'
import { SectionTitle } from '../ui/SectionTitle.jsx'

export function AdminPageHeader({ title, description, eyebrow = 'Administración', action }) {
  return (
    <>
      <Breadcrumbs items={[{ label: 'Administración', to: '/admin' }, { label: title }]} />
      <div className="admin-page-heading">
        <SectionTitle as="h1" eyebrow={eyebrow} title={title} description={description} />
        {action && <div className="admin-page-action">{action}</div>}
      </div>
    </>
  )
}
