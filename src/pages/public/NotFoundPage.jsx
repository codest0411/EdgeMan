import { Link } from 'react-router-dom'
import { Home, ArrowLeft } from 'lucide-react'
import { Helmet } from 'react-helmet-async'
import FuzzyText from '../../components/animations/FuzzyText'

const NotFoundPage = () => {
  return (
    <>
      <Helmet>
        <title>404 - Page Not Found | EdgeMan</title>
        <meta name="description" content="The page you're looking for doesn't exist." />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900 flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center space-y-8">
          {/* 404 with Fuzzy Animation */}
          <div className="space-y-4">
            <FuzzyText 
              baseIntensity={0.2} 
              hoverIntensity={0.5}
              className="text-8xl md:text-9xl font-bold text-neon-blue"
              trigger="continuous"
            >
              404
            </FuzzyText>
            
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
              Page Not Found
            </h1>
            
            <p className="text-gray-600 dark:text-gray-300">
              The page you're looking for doesn't exist or has been moved.
            </p>
          </div>
          
          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/"
              className="btn-primary flex items-center justify-center space-x-2"
            >
              <Home className="w-4 h-4" />
              <span>Go Home</span>
            </Link>
            
            <button
              onClick={() => window.history.back()}
              className="btn-ghost flex items-center justify-center space-x-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Go Back</span>
            </button>
          </div>
          
          {/* Helpful Links */}
          <div className="pt-8 border-t border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Looking for something specific?
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-sm">
              <Link to="/features" className="text-primary-600 hover:text-primary-500 dark:text-primary-400">
                Features
              </Link>
              <Link to="/pricing" className="text-primary-600 hover:text-primary-500 dark:text-primary-400">
                Pricing
              </Link>
              <Link to="/contact" className="text-primary-600 hover:text-primary-500 dark:text-primary-400">
                Contact
              </Link>
              <Link to="/status" className="text-primary-600 hover:text-primary-500 dark:text-primary-400">
                Status
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default NotFoundPage
