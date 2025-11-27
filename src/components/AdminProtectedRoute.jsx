import { Navigate } from 'react-router-dom'
import useAdminAuthStore from '../stores/adminAuthStore'

const AdminProtectedRoute = ({ children }) => {
  const { admin, isLoading } = useAdminAuthStore()
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white">Verifying admin access...</p>
        </div>
      </div>
    )
  }
  
  if (!admin) {
    return <Navigate to="/admin/login" replace />
  }
  
  return children
}

export default AdminProtectedRoute
