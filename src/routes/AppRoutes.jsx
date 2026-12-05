import { Route, Routes } from 'react-router-dom'
import { AdminLayout } from '../layouts/AdminLayout.jsx'
import { PublicLayout } from '../layouts/PublicLayout.jsx'
import { AdminHomePage } from '../pages/admin/AdminHomePage.jsx'
import { StoreHomePage } from '../pages/store/StoreHomePage.jsx'
import { ServiceCatalogPage } from '../pages/store/ServiceCatalogPage.jsx'
import { ServiceCategoriesPage } from '../pages/store/ServiceCategoriesPage.jsx'
import { ServiceDetailPage } from '../pages/store/ServiceDetailPage.jsx'
import { OffersPage } from '../pages/store/OffersPage.jsx'
import { AboutPage } from '../pages/store/AboutPage.jsx'
import { BlogPage } from '../pages/store/BlogPage.jsx'
import { BlogArticlePage } from '../pages/store/BlogArticlePage.jsx'
import { ContactPage } from '../pages/store/ContactPage.jsx'
import { NotFoundPage } from '../pages/NotFoundPage.jsx'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<StoreHomePage />} />
        <Route path="services" element={<ServiceCatalogPage />} />
        <Route path="services/:serviceId" element={<ServiceDetailPage />} />
        <Route path="categories" element={<ServiceCategoriesPage />} />
        <Route path="categories/:categoryId" element={<ServiceCategoriesPage />} />
        <Route path="offers" element={<OffersPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="blog" element={<BlogPage />} />
        <Route path="blog/:articleSlug" element={<BlogArticlePage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminHomePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
