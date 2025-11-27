import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Shield, Lock, Mail, AlertCircle } from 'lucide-react'
import { Helmet } from 'react-helmet-async'
import { useForm } from 'react-hook-form'
import useAdminAuthStore from '../../stores/adminAuthStore'
import GlitchText from '../../components/animations/GlitchText'
import ScrollFloat from '../../components/animations/ScrollFloat'

const AdminLoginPage = () => {
  const [showPassword, setShowPassword] = useState(false)
  const navigate = useNavigate()
  const { adminLogin, isLoading, error, clearError, admin } = useAdminAuthStore()

  const {
    register,
    handleSubmit,
    formState: { errors },
    setFocus
  } = useForm()

  // Redirect if already logged in as admin
  useEffect(() => {
    if (admin) {
      navigate('/admin/dashboard')
    }
  }, [admin, navigate])

  // Focus email field on mount
  useEffect(() => {
    setFocus('email')
  }, [setFocus])

  // Clear error when component unmounts
  useEffect(() => {
    return () => clearError()
  }, [clearError])

  const onSubmit = async (data) => {
    const result = await adminLogin(data.email, data.password)
    if (result.success) {
      navigate('/admin/dashboard')
    }
  }

  return (
    <>
      <Helmet>
        <title>Admin Login | EdgeMan</title>
        <meta name="description" content="Admin access to EdgeMan platform" />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center p-4">
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-red-500/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl"></div>
        </div>

        <div className="relative w-full max-w-md">
          <ScrollFloat animationDuration={1}>
            <div className="bg-gray-800/50 backdrop-blur-xl border border-gray-700/50 rounded-2xl p-8 shadow-2xl">
              {/* Header */}
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-red-600 rounded-2xl mb-4">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <GlitchText 
                  speed={1} 
                  enableShadows={true}
                  className="text-2xl font-bold text-white mb-2"
                >
                  Admin Access
                </GlitchText>
                <p className="text-gray-400">
                  Secure administrative portal
                </p>
              </div>

              {/* Error Message */}
              {error && (
                <ScrollFloat animationDuration={0.5}>
                  <div className="mb-6 p-4 bg-red-900/20 border border-red-500/30 rounded-lg flex items-center space-x-3">
                    <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                    <p className="text-red-300 text-sm">{error}</p>
                  </div>
                </ScrollFloat>
              )}

              {/* Login Form */}
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <ScrollFloat animationDuration={1} delay={0.2}>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Admin Email
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-gray-500" />
                      </div>
                      <input
                        type="email"
                        {...register('email', {
                          required: 'Email is required',
                          pattern: {
                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                            message: 'Invalid email address'
                          }
                        })}
                        className="block w-full pl-10 pr-3 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors duration-200"
                        placeholder="Enter admin email"
                        autoComplete="email"
                      />
                    </div>
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-400">{errors.email.message}</p>
                    )}
                  </div>
                </ScrollFloat>

                <ScrollFloat animationDuration={1} delay={0.3}>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Admin Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-gray-500" />
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        {...register('password', {
                          required: 'Password is required',
                          minLength: {
                            value: 6,
                            message: 'Password must be at least 6 characters'
                          }
                        })}
                        className="block w-full pl-10 pr-12 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors duration-200"
                        placeholder="Enter admin password"
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-300"
                      >
                        {showPassword ? (
                          <EyeOff className="h-5 w-5" />
                        ) : (
                          <Eye className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="mt-1 text-sm text-red-400">{errors.password.message}</p>
                    )}
                  </div>
                </ScrollFloat>

                <ScrollFloat animationDuration={1} delay={0.4}>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    {isLoading ? (
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Authenticating...</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2">
                        <Shield className="w-4 h-4" />
                        <span>Access Admin Panel</span>
                      </div>
                    )}
                  </button>
                </ScrollFloat>
              </form>

              {/* Footer */}
              <ScrollFloat animationDuration={1} delay={0.5}>
                <div className="mt-8 text-center">
                  <div className="border-t border-gray-700 pt-6">
                    <Link
                      to="/login"
                      className="text-sm text-gray-400 hover:text-white transition-colors duration-200"
                    >
                      ← Back to User Login
                    </Link>
                  </div>
                  <p className="text-xs text-gray-500 mt-4">
                    Authorized personnel only. All access is monitored.
                  </p>
                </div>
              </ScrollFloat>
            </div>
          </ScrollFloat>
        </div>
      </div>
    </>
  )
}

export default AdminLoginPage
