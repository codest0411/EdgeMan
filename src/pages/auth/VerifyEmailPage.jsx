import { Link } from 'react-router-dom'
import { Mail, RefreshCw } from 'lucide-react'
import { Helmet } from 'react-helmet-async'

const VerifyEmailPage = () => {
  return (
    <>
      <Helmet>
        <title>Verify Your Email | EdgeMan</title>
        <meta name="description" content="Please verify your email address to continue" />
      </Helmet>

      <div className="text-center space-y-6">
        <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/20 rounded-full flex items-center justify-center mx-auto">
          <Mail className="w-8 h-8 text-primary-600 dark:text-primary-400" />
        </div>
        
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Check your email
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            We've sent a verification link to your email address. 
            Click the link in the email to verify your account and get started.
          </p>
        </div>
        
        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-6">
          <h3 className="font-medium text-gray-900 dark:text-white mb-2">
            What's next?
          </h3>
          <ol className="text-sm text-gray-600 dark:text-gray-400 space-y-2 text-left">
            <li className="flex items-start">
              <span className="flex-shrink-0 w-5 h-5 bg-primary-100 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 rounded-full flex items-center justify-center text-xs font-medium mr-3 mt-0.5">
                1
              </span>
              Check your email inbox (and spam folder)
            </li>
            <li className="flex items-start">
              <span className="flex-shrink-0 w-5 h-5 bg-primary-100 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 rounded-full flex items-center justify-center text-xs font-medium mr-3 mt-0.5">
                2
              </span>
              Click the verification link in the email
            </li>
            <li className="flex items-start">
              <span className="flex-shrink-0 w-5 h-5 bg-primary-100 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 rounded-full flex items-center justify-center text-xs font-medium mr-3 mt-0.5">
                3
              </span>
              Sign in to your EdgeMan account
            </li>
          </ol>
        </div>
        
        <div className="space-y-4">
          <button className="inline-flex items-center text-primary-600 hover:text-primary-500 dark:text-primary-400 text-sm font-medium">
            <RefreshCw className="w-4 h-4 mr-2" />
            Resend verification email
          </button>
          
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Already verified?{' '}
            <Link
              to="/login"
              className="font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400"
            >
              Sign in to your account
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}

export default VerifyEmailPage
