import { Outlet } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, Moon, Sun, Github, Twitter, FileText, Shield, Book, Code } from 'lucide-react'
import { useThemeStore } from '../stores/themeStore'
import GlitchText from '../components/animations/GlitchText'

const PublicLayout = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [showPrivacyModal, setShowPrivacyModal] = useState(false)
  const [showTermsModal, setShowTermsModal] = useState(false)
  const [showDocsModal, setShowDocsModal] = useState(false)
  const [showApiModal, setShowApiModal] = useState(false)
  const { theme, toggleTheme, getEffectiveTheme } = useThemeStore()
  const location = useLocation()
  const effectiveTheme = getEffectiveTheme()
  
  const navigation = [
    { name: 'Features', href: '/features' },
    { name: 'Pricing', href: '/pricing' },
    { name: 'Status', href: '/status' },
    { name: 'Contact', href: '/contact' },
  ]
  
  const isActive = (path) => location.pathname === path
  
  useEffect(() => {
    setIsMenuOpen(false)
  }, [location])
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/20 dark:border-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-neon-gradient rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">E</span>
              </div>
              <GlitchText 
                speed={1} 
                enableShadows={true}
                className="text-xl font-bold text-gray-900 dark:text-white"
              >
                EdgeMan
              </GlitchText>
            </Link>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive(item.href)
                      ? 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20'
                      : 'text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  {item.name}
                </Link>
              ))}
            </div>
            
            {/* Actions */}
            <div className="flex items-center space-x-4">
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
              
              {/* Auth Links */}
              <div className="hidden md:flex items-center space-x-3">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors duration-200"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="btn-neon text-sm"
                >
                  Get Started
                </Link>
              </div>
              
              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden p-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200"
                aria-label="Toggle menu"
              >
                {isMenuOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden glass border-t border-white/20 dark:border-gray-800/50">
            <div className="px-4 py-4 space-y-2">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`block px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive(item.href)
                      ? 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20'
                      : 'text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  {item.name}
                </Link>
              ))}
              
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <Link
                  to="/login"
                  className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="block mt-2 px-3 py-2 rounded-lg text-sm font-medium bg-primary-600 text-white hover:bg-primary-700 transition-all duration-200"
                >
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>
      
      {/* Main Content */}
      <main className="pt-16">
        <Outlet />
      </main>
      
      {/* Footer */}
      <footer className="bg-gray-900 dark:bg-black border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Brand */}
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-neon-gradient rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">E</span>
                </div>
                <span className="text-xl font-bold text-white">EdgeMan</span>
              </div>
              <p className="text-gray-400 text-sm max-w-md">
                A modern API testing platform designed for developers who demand speed, reliability, and beautiful user experiences.
              </p>
            </div>
            
            {/* Product */}
            <div>
              <h3 className="text-white font-semibold mb-4">Product</h3>
              <ul className="space-y-2">
                <li>
                  <Link to="/features" className="text-gray-400 hover:text-white text-sm transition-colors duration-200">
                    Features
                  </Link>
                </li>
                <li>
                  <Link to="/pricing" className="text-gray-400 hover:text-white text-sm transition-colors duration-200">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link to="/status" className="text-gray-400 hover:text-white text-sm transition-colors duration-200">
                    Status
                  </Link>
                </li>
              </ul>
            </div>
            
            {/* Support */}
            <div>
              <h3 className="text-white font-semibold mb-4">Support</h3>
              <ul className="space-y-2">
                <li>
                  <Link to="/contact" className="text-gray-400 hover:text-white text-sm transition-colors duration-200">
                    Contact
                  </Link>
                </li>
                <li>
                  <button 
                    onClick={() => setShowDocsModal(true)}
                    className="text-gray-400 hover:text-white text-sm transition-colors duration-200 text-left"
                  >
                    Documentation
                  </button>
                </li>
                <li>
                  <button 
                    onClick={() => setShowApiModal(true)}
                    className="text-gray-400 hover:text-white text-sm transition-colors duration-200 text-left"
                  >
                    API Reference
                  </button>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              © 2025 EdgeMan. All rights reserved.
            </p>
            <div className="flex items-center space-x-6 mt-4 md:mt-0">
              <button 
                onClick={() => setShowPrivacyModal(true)}
                className="text-gray-400 hover:text-white text-sm transition-colors duration-200"
              >
                Privacy Policy
              </button>
              <button 
                onClick={() => setShowTermsModal(true)}
                className="text-gray-400 hover:text-white text-sm transition-colors duration-200"
              >
                Terms of Service
              </button>
            </div>
          </div>
        </div>
      </footer>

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
                <p>If you have any questions about this Privacy Policy, please contact us at  <a href="Contact">Contact</a></p>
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

      {/* Documentation Modal */}
      {showDocsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
                  <Book className="w-6 h-6 mr-2 text-purple-600" />
                  Documentation
                </h2>
                <button 
                  onClick={() => setShowDocsModal(false)}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="prose dark:prose-invert max-w-none">
                <h3 className="text-lg font-semibold mb-2">Getting Started</h3>
                <p className="mb-4">Welcome to EdgeMan! This guide will help you get started with API testing.</p>
                
                <h3 className="text-lg font-semibold mb-2">Quick Start Guide</h3>
                <ol className="list-decimal list-inside mb-4 space-y-2">
                  <li>Create your account and log in</li>
                  <li>Navigate to the Request Builder</li>
                  <li>Enter your API endpoint URL</li>
                  <li>Configure headers, parameters, and body</li>
                  <li>Send your request and view the response</li>
                </ol>
                
                <h3 className="text-lg font-semibold mb-2">Advanced Features</h3>
                <ul className="list-disc list-inside mb-4 space-y-1">
                  <li>Environment variables for different testing stages</li>
                  <li>Collections to organize your API requests</li>
                  <li>Request history and response caching</li>
                  <li>Team collaboration and sharing</li>
                </ul>
                
                <p className="text-sm text-gray-500">For more detailed documentation, visit our help center.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* API Reference Modal */}
      {showApiModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
                  <Code className="w-6 h-6 mr-2 text-orange-600" />
                  API Reference
                </h2>
                <button 
                  onClick={() => setShowApiModal(false)}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="prose dark:prose-invert max-w-none">
                <h3 className="text-lg font-semibold mb-2">EdgeMan API v1.0</h3>
                <p className="mb-4">Base URL: <code className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">https://api.edgeman.com/v1</code></p>
                
                <h3 className="text-lg font-semibold mb-2">Authentication</h3>
                <p className="mb-2">All API requests require authentication using Bearer tokens:</p>
                <pre className="bg-gray-100 dark:bg-gray-700 p-3 rounded mb-4">
{`Authorization: Bearer YOUR_API_TOKEN`}
                </pre>
                
                <h3 className="text-lg font-semibold mb-2">Endpoints</h3>
                <div className="space-y-3">
                  <div>
                    <code className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm">GET</code>
                    <span className="ml-2">/collections</span>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Retrieve all collections</p>
                  </div>
                  <div>
                    <code className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">POST</code>
                    <span className="ml-2">/collections</span>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Create a new collection</p>
                  </div>
                  <div>
                    <code className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm">GET</code>
                    <span className="ml-2">/history</span>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Get request history</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PublicLayout
