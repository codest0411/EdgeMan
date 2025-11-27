import { Outlet } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useThemeStore } from '../stores/themeStore'
import { Moon, Sun, ArrowLeft, X, Shield, FileText } from 'lucide-react'
import GlitchText from '../components/animations/GlitchText'

const AuthLayout = () => {
  const [showPrivacyModal, setShowPrivacyModal] = useState(false)
  const [showTermsModal, setShowTermsModal] = useState(false)
  const { toggleTheme, getEffectiveTheme } = useThemeStore()
  const effectiveTheme = getEffectiveTheme()

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900 flex">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary-600 to-primary-800 dark:from-primary-800 dark:to-primary-900">
          <div className="absolute inset-0 bg-black/20"></div>
          <div className="absolute inset-0 opacity-10">
            <div className="w-full h-full bg-repeat" style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='7' cy='7' r='1'/%3E%3Ccircle cx='27' cy='7' r='1'/%3E%3Ccircle cx='47' cy='7' r='1'/%3E%3Ccircle cx='7' cy='27' r='1'/%3E%3Ccircle cx='27' cy='27' r='1'/%3E%3Ccircle cx='47' cy='27' r='1'/%3E%3Ccircle cx='7' cy='47' r='1'/%3E%3Ccircle cx='27' cy='47' r='1'/%3E%3Ccircle cx='47' cy='47' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
            }}></div>
          </div>
        </div>
        
        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center items-center p-12 text-white">
          <div className="max-w-md text-center space-y-6">
            {/* Logo */}
            <div className="flex items-center justify-center space-x-3 mb-8">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-xl">E</span>
              </div>
              <GlitchText 
                speed={1} 
                enableShadows={true}
                className="text-3xl font-bold text-white"
                trigger="continuous"
              >
                EdgeMan
              </GlitchText>
            </div>
            
            <h1 className="text-4xl font-bold leading-tight">
              Modern API Testing Platform
            </h1>
            
            <p className="text-xl text-white/80">
              Built for developers who demand speed, reliability, and beautiful user experiences.
            </p>
            
            <div className="grid grid-cols-2 gap-4 pt-8">
              <div className="text-center">
                <div className="text-2xl font-bold">10M+</div>
                <div className="text-sm text-white/70">API Requests</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">50K+</div>
                <div className="text-sm text-white/70">Developers</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">99.9%</div>
                <div className="text-sm text-white/70">Uptime</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">24/7</div>
                <div className="text-sm text-white/70">Support</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Right Side - Auth Form */}
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-20 xl:px-24">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center space-x-4">
            {/* Back Button */}
            <Link 
              to="/" 
              className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors duration-200"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="text-sm font-medium">Back to Home</span>
            </Link>
            
            {/* Mobile Logo */}
            <Link to="/" className="lg:hidden flex items-center space-x-2 ml-4">
              <div className="w-8 h-8 bg-neon-gradient rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">E</span>
              </div>
              <span className="text-xl font-bold text-gray-900 dark:text-white">EdgeMan</span>
            </Link>
          </div>
          
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200"
            aria-label="Toggle theme"
          >
            {effectiveTheme === 'dark' ? (
              <Sun className="w-5 h-5" />
            ) : (
              <Moon className="w-5 h-5" />
            )}
          </button>
        </div>
        
        {/* Auth Form */}
        <div className="w-full max-w-sm mx-auto">
          <Outlet />
        </div>
        
        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            By continuing, you agree to our{' '}
            <button 
              onClick={() => setShowTermsModal(true)}
              className="text-primary-600 hover:text-primary-500 dark:text-primary-400 underline"
            >
              Terms of Service
            </button>{' '}
            and{' '}
            <button 
              onClick={() => setShowPrivacyModal(true)}
              className="text-primary-600 hover:text-primary-500 dark:text-primary-400 underline"
            >
              Privacy Policy
            </button>
          </p>
        </div>
      </div>

      {/* Modal Components */}
      {/* Privacy Policy Modal */}
      {showPrivacyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
                  <Shield className="w-6 h-6 mr-2 text-blue-600" />
                  Privacy Policy
                </h2>
                <button 
                  onClick={() => setShowPrivacyModal(false)}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="prose dark:prose-invert max-w-none">
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  Last updated: November 24, 2025
                </p>
                <h3 className="text-lg font-semibold mb-2">Information We Collect</h3>
                <p className="mb-4">We collect information you provide directly to us, such as when you create an account, use our services, or contact us for support.</p>
                
                <h3 className="text-lg font-semibold mb-2">How We Use Your Information</h3>
                <p className="mb-4">We use the information we collect to provide, maintain, and improve our services, process transactions, and communicate with you.</p>
                
                <h3 className="text-lg font-semibold mb-2">Data Security</h3>
                <p className="mb-4">We implement appropriate security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction.</p>
                
                <h3 className="text-lg font-semibold mb-2">Contact Us</h3>
                <p>If you have any questions about this Privacy Policy, please contact us at <a href="contact">Contact</a></p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Terms of Service Modal */}
      {showTermsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
                  <FileText className="w-6 h-6 mr-2 text-green-600" />
                  Terms of Service
                </h2>
                <button 
                  onClick={() => setShowTermsModal(false)}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="prose dark:prose-invert max-w-none">
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  Last updated: November 24, 2025
                </p>
                <h3 className="text-lg font-semibold mb-2">Acceptance of Terms</h3>
                <p className="mb-4">By accessing and using EdgeMan, you accept and agree to be bound by the terms and provision of this agreement.</p>
                
                <h3 className="text-lg font-semibold mb-2">Use License</h3>
                <p className="mb-4">Permission is granted to temporarily use EdgeMan for personal, non-commercial transitory viewing only.</p>
                
                <h3 className="text-lg font-semibold mb-2">Service Availability</h3>
                <p className="mb-4">We strive to maintain 99.9% uptime but cannot guarantee uninterrupted service availability.</p>
                
                <h3 className="text-lg font-semibold mb-2">Contact Information</h3>
                <p>For questions about these Terms, contact us at <a href="contact">Contact</a></p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AuthLayout
