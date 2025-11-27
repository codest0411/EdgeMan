import { useState, useEffect } from 'react'
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { 
  Menu, 
  X, 
  Shield, 
  Users, 
  BarChart3, 
  Database, 
  Settings, 
  Activity,
  LogOut,
  Moon,
  Sun,
  Bell,
  Search,
  AlertTriangle,
  MessageCircle
} from 'lucide-react'
import useAdminAuthStore from '../stores/adminAuthStore'
import { useThemeStore } from '../stores/themeStore'
import GlitchText from '../components/animations/GlitchText'

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const { admin, adminLogout } = useAdminAuthStore()
  const { toggleTheme, getEffectiveTheme } = useThemeStore()
  const location = useLocation()
  const navigate = useNavigate()
  const effectiveTheme = getEffectiveTheme()

  const adminNavigation = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: BarChart3 },
    { name: 'User Management', href: '/admin/users', icon: Users },
    { name: 'Messages', href: '/admin/messages', icon: MessageCircle },
    { name: 'System Settings', href: '/admin/settings', icon: Settings },
  ]

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/')

  const handleAdminLogout = () => {
    if (window.confirm('Are you sure you want to logout from admin panel?')) {
      adminLogout()
      navigate('/admin/login')
    }
  }

  // Close sidebar on route change
  useEffect(() => {
    setSidebarOpen(false)
  }, [location])

  // Redirect if not authenticated
  useEffect(() => {
    if (!admin) {
      navigate('/admin/login')
    }
  }, [admin, navigate])

  if (!admin) {
    return null // Will redirect to login
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex">
      {/* Admin Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-gray-800 border-r border-gray-700 transform ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}>
        <div className="flex flex-col h-full">
          {/* Admin Logo */}
          <div className="flex items-center justify-between h-16 px-4 border-b border-gray-700 bg-red-900/20">
            <Link to="/admin/dashboard" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <GlitchText 
                  speed={1} 
                  enableShadows={true}
                  className="text-lg font-bold text-white"
                >
                  Admin Panel
                </GlitchText>
                <p className="text-xs text-red-300">EdgeMan</p>
              </div>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-2 rounded-lg text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Admin Navigation */}
          <nav className="flex-1 px-4 py-4 space-y-2">
            {adminNavigation.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive(item.href)
                      ? 'bg-red-600 text-white shadow-lg'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  {item.name}
                </Link>
              )
            })}
          </nav>

          {/* Admin User Info */}
          <div className="p-4 border-t border-gray-700 bg-gray-800/50">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {admin.name}
                </p>
                <p className="text-xs text-gray-400 truncate">
                  Super Administrator
                </p>
              </div>
            </div>
            
            <button
              onClick={handleAdminLogout}
              className="w-full flex items-center px-3 py-2 rounded-lg text-sm font-medium text-red-400 hover:bg-red-900/20 transition-colors duration-200"
            >
              <LogOut className="w-4 h-4 mr-3" />
              Logout Admin
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:ml-0">
        {/* Admin Top Bar - Responsive */}
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 h-14 sm:h-16 flex items-center justify-between px-3 sm:px-4 lg:px-6">
          {/* Mobile Menu Button */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Admin Search - Hidden on small screens */}
          <div className="hidden sm:flex flex-1 max-w-lg mx-4">
            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-9 sm:pl-10 pr-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg leading-5 bg-white dark:bg-gray-700 placeholder-gray-500 dark:placeholder-gray-400 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500"
                placeholder="Search admin panel..."
              />
            </div>
          </div>

          {/* Mobile Title - Visible on small screens */}
          <div className="sm:hidden flex-1 text-center">
            <h1 className="text-lg font-semibold text-gray-900 dark:text-white">Admin Panel</h1>
          </div>

          {/* Admin Actions - Responsive */}
          <div className="flex items-center space-x-2 sm:space-x-3 lg:space-x-4">
            {/* System Alerts - Hidden on mobile */}
            <button className="hidden sm:block p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 relative">
              <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-yellow-500 rounded-full"></span>
            </button>

            {/* Notifications */}
            <button className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 relative">
              <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              {effectiveTheme === 'dark' ? (
                <Sun className="w-4 h-4 sm:w-5 sm:h-5" />
              ) : (
                <Moon className="w-4 h-4 sm:w-5 sm:h-5" />
              )}
            </button>

            {/* Admin Avatar */}
            <div className="w-7 h-7 sm:w-8 sm:h-8 bg-red-600 rounded-full flex items-center justify-center">
              <Shield className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
            </div>
          </div>
        </header>

        {/* Admin Page Content - Responsive */}
        <main className="flex-1 overflow-auto bg-gray-50 dark:bg-gray-900">
          <Outlet />
        </main>
      </div>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  )
}

export default AdminLayout
