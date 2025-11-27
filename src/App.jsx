import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuthStore } from './stores/authStore'
import { useThemeStore } from './stores/themeStore'

// Layout Components
import PublicLayout from './layouts/PublicLayout'
import AuthLayout from './layouts/AuthLayout'
import AppLayout from './layouts/AppLayout'
import AdminLayout from './layouts/AdminLayout'

// Public Pages
import LandingPage from './pages/public/LandingPage'
import PricingPage from './pages/public/PricingPage'
import FeaturesPage from './pages/public/FeaturesPage'
import ContactPage from './pages/public/ContactPage'
import StatusPage from './pages/public/StatusPage'
import NotFoundPage from './pages/public/NotFoundPage'

// Auth Pages
import LoginPage from './pages/auth/LoginPage'
import SignupPage from './pages/auth/SignupPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ResetPasswordPage from './pages/auth/ResetPasswordPage'
import VerifyEmailPage from './pages/auth/VerifyEmailPage'
import TwoFactorPage from './pages/auth/TwoFactorPage'

// Onboarding Pages (commented out - not implemented yet)
// import WelcomePage from './pages/onboarding/WelcomePage'
// import ThemeSelectorPage from './pages/onboarding/ThemeSelectorPage'
// import SetupWizardPage from './pages/onboarding/SetupWizardPage'

// App Pages
import DashboardPage from './pages/app/DashboardPage'
import RequestBuilderPage from './pages/app/RequestBuilderPage'
import HistoryPage from './pages/app/HistoryPage'
import CollectionsPage from './pages/app/CollectionsPage'
import CollectionDetailPage from './pages/app/CollectionDetailPage'
import EnvironmentsPage from './pages/app/EnvironmentsPage'
import MonitoringPage from './pages/app/MonitoringPage'
import SettingsPage from './pages/app/SettingsPage'

// Admin Pages
import AdminLoginPage from './pages/admin/AdminLoginPage'
import AdminDashboardPage from './pages/admin/AdminDashboardPage'
import UserManagementPage from './pages/admin/UserManagementPage'
import SystemAnalyticsPage from './pages/admin/SystemAnalyticsPage'
import AdminMonitoringPage from './pages/admin/AdminMonitoringPage'
import AdminMessagesPage from './pages/admin/AdminMessagesPage'
import DatabasePage from './pages/admin/DatabasePage'
import AdminSettingsPage from './pages/admin/AdminSettingsPage'
import AdminProtectedRoute from './components/AdminProtectedRoute'

// Import admin auth store
import useAdminAuthStore from './stores/adminAuthStore'

// Protected Route Component
const ProtectedRoute = ({ children, requireAuth = true, requireAdmin = false }) => {
  const { user, isLoading } = useAuthStore()
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner w-8 h-8"></div>
      </div>
    )
  }
  
  if (requireAuth && !user) {
    return <Navigate to="/login" replace />
  }
  
  if (!requireAuth && user) {
    return <Navigate to="/dashboard" replace />
  }
  
  if (requireAdmin && (!user || !user.is_admin)) {
    return <Navigate to="/dashboard" replace />
  }
  
  return children
}

function App() {
  const { initialize } = useAuthStore()
  const { initializeAdmin } = useAdminAuthStore()
  const { theme, initializeTheme } = useThemeStore()
  
  useEffect(() => {
    initialize()
    initializeAdmin()
    initializeTheme()
  }, [initialize, initializeAdmin, initializeTheme])
  
  useEffect(() => {
    document.documentElement.className = theme
  }, [theme])
  
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<PublicLayout />}>
          <Route index element={<LandingPage />} />
          <Route path="pricing" element={<PricingPage />} />
          <Route path="features" element={<FeaturesPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="status" element={<StatusPage />} />
        </Route>
        
        {/* Auth Routes */}
        <Route path="/" element={<AuthLayout />}>
          <Route path="login" element={
            <ProtectedRoute requireAuth={false}>
              <LoginPage />
            </ProtectedRoute>
          } />
          <Route path="signup" element={
            <ProtectedRoute requireAuth={false}>
              <SignupPage />
            </ProtectedRoute>
          } />
          <Route path="forgot-password" element={
            <ProtectedRoute requireAuth={false}>
              <ForgotPasswordPage />
            </ProtectedRoute>
          } />
          <Route path="reset-password" element={
            <ProtectedRoute requireAuth={false}>
              <ResetPasswordPage />
            </ProtectedRoute>
          } />
          <Route path="verify-email" element={
            <ProtectedRoute requireAuth={false}>
              <VerifyEmailPage />
            </ProtectedRoute>
          } />
          <Route path="two-factor" element={<TwoFactorPage />} />
        </Route>
        
        {/* Onboarding Routes - Commented out for now */}
        {/* <Route path="/onboarding" element={
          <ProtectedRoute>
            <AuthLayout />
          </ProtectedRoute>
        }>
          <Route path="welcome" element={<WelcomePage />} />
          <Route path="theme" element={<ThemeSelectorPage />} />
          <Route path="setup" element={<SetupWizardPage />} />
        </Route> */}
        
        {/* App Routes */}
        <Route path="/" element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="request" element={<RequestBuilderPage />} />
          <Route path="request-builder" element={<RequestBuilderPage />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="collections" element={<CollectionsPage />} />
          <Route path="collections/:id" element={<CollectionDetailPage />} />
          <Route path="environments" element={<EnvironmentsPage />} />
          <Route path="monitoring" element={<MonitoringPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="settings/:tab" element={<SettingsPage />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={
          <AdminProtectedRoute>
            <AdminLayout />
          </AdminProtectedRoute>
        }>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="users" element={<UserManagementPage />} />
          <Route path="analytics" element={<SystemAnalyticsPage />} />
          <Route path="monitoring" element={<AdminMonitoringPage />} />
          <Route path="messages" element={<AdminMessagesPage />} />
          <Route path="database" element={<DatabasePage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>
        
        {/* 404 Route */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  )
}

export default App
