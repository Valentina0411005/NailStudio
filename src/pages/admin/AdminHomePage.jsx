import { Breadcrumbs } from '../../components/ui/Breadcrumbs.jsx'
import { SectionTitle } from '../../components/ui/SectionTitle.jsx'

export function AdminHomePage() {
  return (
    <>
      <Breadcrumbs items={[{ label: 'Administración', to: '/admin' }, { label: 'Resumen' }]} />
      <SectionTitle
        as="h1"
        eyebrow="Área administrativa"
        title="Panel administrativo"
        description="Una base visual preparada para futuras herramientas de gestión."
      />
      <section className="admin-welcome-panel">
        <span className="admin-welcome-mark" aria-hidden="true">N</span>
        <div>
          <h2>Tu espacio de trabajo</h2>
          <p>
            La autenticación, los datos y las funciones de administración se definirán junto con el backend.
          </p>
        </div>
      </section>
    </>
  )
}
