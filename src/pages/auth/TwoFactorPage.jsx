import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Shield, ArrowLeft } from 'lucide-react'
import { Helmet } from 'react-helmet-async'

const TwoFactorPage = () => {
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm()

  const onSubmit = async (data) => {
    setIsLoading(true)
    try {
      // Simulate 2FA verification
      await new Promise(resolve => setTimeout(resolve, 1000))
      navigate('/dashboard')
    } catch (error) {
      console.error('2FA verification error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>Two-Factor Authentication | EdgeMan</title>
        <meta name="description" content="Enter your two-factor authentication code" />
      </Helmet>

      <div className="space-y-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Shield className="w-8 h-8 text-primary-600 dark:text-primary-400" />
          </div>
          
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
            Two-Factor Authentication
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Enter the 6-digit code from your authenticator app
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label htmlFor="code" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Authentication Code
            </label>
            <input
              {...register('code', {
                required: 'Authentication code is required',
                pattern: {
                  value: /^\d{6}$/,
                  message: 'Code must be 6 digits',
                },
              })}
              type="text"
              id="code"
              maxLength={6}
              className="block w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm placeholder-gray-400 dark:placeholder-gray-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200 text-center text-2xl tracking-widest font-mono"
              placeholder="000000"
            />
            {errors.code && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {errors.code.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              'Verify'
            )}
          </button>
        </form>

        <div className="text-center space-y-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Can't access your authenticator app?
          </p>
          
          <button className="text-primary-600 hover:text-primary-500 dark:text-primary-400 text-sm font-medium">
            Use backup code instead
          </button>
          
          <div className="pt-4">
            <button className="inline-flex items-center text-gray-600 hover:text-gray-500 dark:text-gray-400 text-sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to sign in
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export default TwoFactorPage
