import { lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import AdminLayout from './components/AdminLayout'
import ProtectedRoute from './components/ProtectedRoute'
import ScrollManager from './components/ScrollManager'
import SEO from './components/SEO'
import { autoDealerSchema } from './lib/schema'

const HomePage = lazy(() => import('./pages/HomePage'))
const InventoryPage = lazy(() => import('./pages/InventoryPage'))
const VehicleDetailPage = lazy(() => import('./pages/VehicleDetailPage'))
const ComparePage = lazy(() => import('./pages/ComparePage'))
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'))
const TermsPage = lazy(() => import('./pages/TermsPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))
const LoginPage = lazy(() => import('./pages/admin/LoginPage'))
const DashboardPage = lazy(() => import('./pages/admin/DashboardPage'))
const VehicleFormPage = lazy(() => import('./pages/admin/VehicleFormPage'))

export default function App() {
  return (
    <>
      <SEO jsonLd={autoDealerSchema()} />
      <ScrollManager />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="inventario" element={<InventoryPage />} />
          <Route path="vehiculo/:id" element={<VehicleDetailPage />} />
          <Route path="comparar" element={<ComparePage />} />
          <Route path="privacidad" element={<PrivacyPage />} />
          <Route path="terminos" element={<TermsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route index element={<DashboardPage />} />
            <Route path="vehiculos/nuevo" element={<VehicleFormPage />} />
            <Route path="vehiculos/:id" element={<VehicleFormPage />} />
          </Route>
        </Route>
      </Routes>
    </>
  )
}
