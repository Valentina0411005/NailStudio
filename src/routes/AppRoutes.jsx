import { Route, Routes } from 'react-router-dom'
import { AdminLayout } from '../layouts/AdminLayout.jsx'
import { PublicLayout } from '../layouts/PublicLayout.jsx'
import { RequireCustomerSession } from '../components/RequireCustomerSession.jsx'
import { AdminHomePage } from '../pages/admin/AdminHomePage.jsx'
import { AdminServicesPage } from '../pages/admin/AdminServicesPage.jsx'
import { AdminServiceDetailPage } from '../pages/admin/AdminServiceDetailPage.jsx'
import { AdminServiceFormPage } from '../pages/admin/AdminServiceFormPage.jsx'
import { AdminCategoriesPage } from '../pages/admin/AdminCategoriesPage.jsx'
import { AdminCategoryFormPage } from '../pages/admin/AdminCategoryFormPage.jsx'
import { AdminUsersPage } from '../pages/admin/AdminUsersPage.jsx'
import { AdminUserDetailPage } from '../pages/admin/AdminUserDetailPage.jsx'
import { AdminUserFormPage } from '../pages/admin/AdminUserFormPage.jsx'
import { AdminPromotionsPage } from '../pages/admin/AdminPromotionsPage.jsx'
import { AdminPromotionFormPage } from '../pages/admin/AdminPromotionFormPage.jsx'
import { AdminOperationsPage } from '../pages/admin/AdminOperationsPage.jsx'
import { AdminOperationDetailPage } from '../pages/admin/AdminOperationDetailPage.jsx'
import { AdminContactMessagesPage } from '../pages/admin/AdminContactMessagesPage.jsx'
import { StoreHomePage } from '../pages/store/StoreHomePage.jsx'
import { ServiceCatalogPage } from '../pages/store/ServiceCatalogPage.jsx'
import { ServiceCategoriesPage } from '../pages/store/ServiceCategoriesPage.jsx'
import { ServiceDetailPage } from '../pages/store/ServiceDetailPage.jsx'
import { OffersPage } from '../pages/store/OffersPage.jsx'
import { AboutPage } from '../pages/store/AboutPage.jsx'
import { BlogPage } from '../pages/store/BlogPage.jsx'
import { BlogArticlePage } from '../pages/store/BlogArticlePage.jsx'
import { ContactPage } from '../pages/store/ContactPage.jsx'
import { CartPage } from '../pages/store/CartPage.jsx'
import { CheckoutPage } from '../pages/store/CheckoutPage.jsx'
import { CheckoutSuccessPage } from '../pages/store/CheckoutSuccessPage.jsx'
import { CheckoutFailurePage } from '../pages/store/CheckoutFailurePage.jsx'
import { LoginPage } from '../pages/customer/LoginPage.jsx'
import { RegisterPage } from '../pages/customer/RegisterPage.jsx'
import { PasswordRecoveryPage } from '../pages/customer/PasswordRecoveryPage.jsx'
import { PasswordResetPage } from '../pages/customer/PasswordResetPage.jsx'
import { CustomerProfilePage } from '../pages/customer/CustomerProfilePage.jsx'
import { NotFoundPage } from '../pages/NotFoundPage.jsx'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<PublicLayout />}>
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
        <Route path="account/login" element={<LoginPage />} />
        <Route path="account/register" element={<RegisterPage />} />
        <Route path="account/recovery" element={<PasswordRecoveryPage />} />
        <Route path="account/reset-password" element={<PasswordResetPage />} />
        <Route path="account/profile" element={<RequireCustomerSession><CustomerProfilePage /></RequireCustomerSession>} />
        <Route path="cart" element={<RequireCustomerSession><CartPage /></RequireCustomerSession>} />
        <Route path="/checkout" element={<RequireCustomerSession><CheckoutPage /></RequireCustomerSession>} />
        <Route path="checkout/success/:reservationId" element={<RequireCustomerSession><CheckoutSuccessPage /></RequireCustomerSession>} />
        <Route path="checkout/failure" element={<RequireCustomerSession><CheckoutFailurePage /></RequireCustomerSession>} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminHomePage />} />
        <Route path="services" element={<AdminServicesPage />} />
        <Route path="services/new" element={<AdminServiceFormPage />} />
        <Route path="services/:serviceId/edit" element={<AdminServiceFormPage />} />
        <Route path="services/:serviceId" element={<AdminServiceDetailPage />} />
        <Route path="categories" element={<AdminCategoriesPage />} />
        <Route path="categories/new" element={<AdminCategoryFormPage />} />
        <Route path="categories/:categoryId/edit" element={<AdminCategoryFormPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="users/new" element={<AdminUserFormPage />} />
        <Route path="users/:userId/edit" element={<AdminUserFormPage />} />
        <Route path="users/:userId" element={<AdminUserDetailPage />} />
        <Route path="promotions" element={<AdminPromotionsPage />} />
        <Route path="promotions/new" element={<AdminPromotionFormPage />} />
        <Route path="promotions/:promotionId/edit" element={<AdminPromotionFormPage />} />
        <Route path="operations" element={<AdminOperationsPage />} />
        <Route path="operations/:operationId" element={<AdminOperationDetailPage />} />
        <Route path="messages" element={<AdminContactMessagesPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
