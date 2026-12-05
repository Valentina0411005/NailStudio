import { Route, Routes } from 'react-router-dom'
import { AdminLayout } from '../layouts/AdminLayout.jsx'
import { PublicLayout } from '../layouts/PublicLayout.jsx'
import { AdminHomePage } from '../pages/admin/AdminHomePage.jsx'
import { StoreHomePage } from '../pages/store/StoreHomePage.jsx'
import { NotFoundPage } from '../pages/NotFoundPage.jsx'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<StoreHomePage />} />
      </Route>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminHomePage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
