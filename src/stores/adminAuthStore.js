import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Admin credentials from environment variables
const ADMIN_CREDENTIALS = {
  email: import.meta.env.VITE_ADMIN_EMAIL || 'edgeman@gmail.com',
  password: import.meta.env.VITE_ADMIN_PASSWORD || 'Chirag@00'
}

const useAdminAuthStore = create(
  persist(
    (set, get) => ({
      admin: null,
      isLoading: false,
      error: null,

      // Admin login
      adminLogin: async (email, password) => {
        set({ isLoading: true, error: null })
        
        try {
          // Simulate API call delay
          await new Promise(resolve => setTimeout(resolve, 1000))
          
          // Check credentials
          if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
            const admin = {
              id: 'admin_1',
              email: ADMIN_CREDENTIALS.email,
              name: 'EdgeMan Admin',
              role: 'super_admin',
              loginTime: new Date().toISOString()
            }
            
            set({ admin, isLoading: false, error: null })
            return { success: true }
          } else {
            set({ isLoading: false, error: 'Invalid admin credentials' })
            return { success: false, error: 'Invalid admin credentials' }
          }
        } catch (error) {
          set({ isLoading: false, error: 'Login failed' })
          return { success: false, error: 'Login failed' }
        }
      },

      // Admin logout
      adminLogout: () => {
        set({ admin: null, error: null })
      },

      // Check if admin is authenticated
      isAdminAuthenticated: () => {
        const { admin } = get()
        return !!admin
      },

      // Clear error
      clearError: () => {
        set({ error: null })
      },

      // Initialize admin auth
      initializeAdmin: () => {
        // This will be called on app start to restore admin session if exists
        const { admin } = get()
        if (admin) {
          // Verify admin session is still valid (you can add expiry logic here)
          console.log('Admin session restored:', admin.email)
        }
      }
    }),
    {
      name: 'edgeman-admin-auth',
      partialize: (state) => ({ admin: state.admin })
    }
  )
)

export default useAdminAuthStore
