import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import { CartProvider } from './contexts/CartContext.jsx'
import { AdminRoleProvider } from './contexts/AdminRoleContext.jsx'
import App from './App.jsx'
import './styles/global.css'
import './styles/store.css'
import './styles/admin.css'
import './styles/public-pages.css'
import './styles/customer-flow.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AdminRoleProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </AdminRoleProvider>
    </BrowserRouter>
  </StrictMode>,
)
