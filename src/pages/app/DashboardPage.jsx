import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  Plus, 
  Send, 
  Clock, 
  FolderOpen, 
  BarChart3, 
  TrendingUp, 
  Activity,
  Zap,
  Users,
  Globe
} from 'lucide-react'
import { Helmet } from 'react-helmet-async'
import { useAuthStore } from '../../stores/authStore'
import ScrollFloat from '../../components/animations/ScrollFloat'
import { supabase } from '../../lib/supabase'
import toast from 'react-hot-toast'

const DashboardPage = () => {
  const { user, session } = useAuthStore()
  const [stats, setStats] = useState({
    totalRequests: 0,
    totalCollections: 0,
    totalEnvironments: 0,
    totalMonitors: 0,
    avgResponseTime: 0,
    successRate: 0
  })
  
  const [recentRequests, setRecentRequests] = useState([])
  const [recentCollections, setRecentCollections] = useState([])

  useEffect(() => {
    if (user?.id) {
      loadDashboardData()
    }
  }, [user])
  
  const loadDashboardData = async () => {
    if (!user?.id) return
    
    try {
      // Load all user data from Supabase
      const [collectionsResult, environmentsResult, historyResult, monitorsResult] = await Promise.all([
        supabase.from('collections').select('*').eq('user_id', user.id),
        supabase.from('environments').select('*').eq('user_id', user.id),
        supabase.from('request_history').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(10),
        supabase.from('api_monitors').select('*').eq('user_id', user.id)
      ])
      
      const collections = collectionsResult.data || []
      const environments = environmentsResult.data || []
      const history = historyResult.data || []
      const monitors = monitorsResult.data || []
      
      // Calculate real statistics
      const totalRequests = history.length
      const successfulRequests = history.filter(h => h.response_status >= 200 && h.response_status < 400).length
      const avgResponseTime = totalRequests > 0 
        ? history.reduce((sum, h) => sum + (h.response_time || 0), 0) / totalRequests 
        : 0
      const successRate = totalRequests > 0 ? (successfulRequests / totalRequests) * 100 : 0
      
      // Set the real data
      setRecentCollections(collections.slice(0, 3))
      setRecentRequests(history.slice(0, 5))
      
      setStats({
        totalRequests,
        totalCollections: collections.length,
        totalEnvironments: environments.length,
        totalMonitors: monitors.length,
        avgResponseTime: Math.round(avgResponseTime),
        successRate: Math.round(successRate)
      })
      
      console.log('✅ Dashboard data loaded from Supabase')
    } catch (error) {
      console.error('Error loading dashboard data:', error)
    }
  }

  const quickActions = [
    {
      name: 'New Request',
      description: 'Create a new API request',
      href: '/request',
      icon: Send,
      color: 'bg-blue-500 hover:bg-blue-600'
    },
    {
      name: 'New Collection',
      description: 'Organize your requests',
      href: '/collections',
      icon: FolderOpen,
      color: 'bg-green-500 hover:bg-green-600'
    },
    {
      name: 'Import Collection',
      description: 'Import from Postman or OpenAPI',
      href: '/collections?import=true',
      icon: Plus,
      color: 'bg-purple-500 hover:bg-purple-600'
    }
  ]

  const statCards = [
    {
      name: 'Requests',
      value: stats.totalRequests.toLocaleString(),
      icon: Send,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20'
    },
    {
      name: 'Collections',
      value: stats.totalCollections.toLocaleString(),
      icon: FolderOpen,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-50 dark:bg-green-900/20'
    },
    {
      name: 'Environments',
      value: stats.totalEnvironments.toLocaleString(),
      icon: Globe,
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20'
    },
    {
      name: 'Monitors',
      value: stats.totalMonitors.toLocaleString(),
      icon: Activity,
      color: 'text-orange-600 dark:text-orange-400',
      bgColor: 'bg-orange-50 dark:bg-orange-900/20'
    }
  ]

  return (
    <>
      <Helmet>
        <title>Dashboard | EdgeMan</title>
        <meta name="description" content="Your API testing dashboard" />
      </Helmet>

      <div className="p-6 space-y-6">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-primary-500 to-primary-600 dark:from-primary-600 dark:to-primary-700 rounded-xl p-6 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-10 translate-x-10"></div>
          
          <div className="relative z-10">
            <ScrollFloat animationDuration={1}>
              <h1 className="text-2xl font-bold mb-2">
                Welcome back, {user?.full_name || 'Developer'}! 👋
              </h1>
            </ScrollFloat>
            <ScrollFloat animationDuration={1} delay={0.2}>
              <p className="text-primary-100 mb-4">
                Ready to test some APIs? Let's build something amazing.
              </p>
            </ScrollFloat>
            <ScrollFloat animationDuration={1} delay={0.4}>
              <Link
                to="/request"
                className="inline-flex items-center px-4 py-2 bg-white text-primary-600 rounded-lg font-medium hover:bg-primary-50 transition-colors duration-200 text-sm"
              >
                <Send className="w-4 h-4 mr-2" />
                Create New Request
              </Link>
            </ScrollFloat>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((stat, index) => {
            const Icon = stat.icon
            return (
              <ScrollFloat key={stat.name} animationDuration={1} delay={index * 0.1}>
                <div className="bg-white dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200 hover:border-primary-200 dark:hover:border-primary-700">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                        {stat.name}
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {stat.value}
                      </p>
                    </div>
                    <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                      <Icon className={`w-6 h-6 ${stat.color}`} />
                    </div>
                  </div>
                </div>
              </ScrollFloat>
            )
          })}
        </div>

        {/* Quick Actions */}
        <ScrollFloat animationDuration={1} delay={0.6}>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Quick Actions
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {quickActions.map((action) => {
                const Icon = action.icon
                return (
                  <Link
                    key={action.name}
                    to={action.href}
                    className="group p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-600 transition-all duration-200 hover:shadow-lg hover:-translate-y-1"
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`p-3 rounded-xl ${action.color} text-white group-hover:scale-110 transition-transform duration-200`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white text-sm">
                          {action.name}
                        </h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {action.description}
                        </p>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </ScrollFloat>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Requests */}
          <ScrollFloat animationDuration={1} delay={0.8}>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Recent Requests
                </h2>
                <Link
                  to="/history"
                  className="text-primary-600 dark:text-primary-400 hover:text-primary-500 text-sm font-medium"
                >
                  View all
                </Link>
              </div>
              
              {recentRequests.length > 0 ? (
                <div className="space-y-3">
                  {recentRequests.map((request) => (
                    <div
                      key={request.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                    >
                      <div className="flex items-center space-x-3">
                        <span className={`px-2 py-1 text-xs font-medium rounded ${
                          request.method === 'GET' ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' :
                          request.method === 'POST' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400' :
                          request.method === 'PUT' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400' :
                          request.method === 'DELETE' ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400' :
                          'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
                        }`}>
                          {request.method}
                        </span>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white truncate max-w-xs">
                            {request.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {new Date(request.timestamp).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`w-2 h-2 rounded-full ${
                          request.status >= 200 && request.status < 300 ? 'bg-green-500' :
                          request.status >= 300 && request.status < 400 ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`}></span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {request.responseTime}ms
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">
                    No requests yet. Create your first request to get started!
                  </p>
                </div>
              )}
            </div>
          </ScrollFloat>

          {/* Recent Collections */}
          <ScrollFloat animationDuration={1} delay={1}>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Collections
                </h2>
                <Link
                  to="/collections"
                  className="text-primary-600 dark:text-primary-400 hover:text-primary-500 text-sm font-medium"
                >
                  View all
                </Link>
              </div>
              
              {recentCollections.length > 0 ? (
                <div className="space-y-3">
                  {recentCollections.map((collection) => (
                    <Link
                      key={collection.id}
                      to={`/collections/${collection.id}`}
                      className="block p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div 
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: collection.color || '#3B82F6' }}
                          ></div>
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {collection.name}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {collection.collection_items?.length || 0} requests
                            </p>
                          </div>
                        </div>
                        <FolderOpen className="w-4 h-4 text-gray-400" />
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FolderOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">
                    No collections yet. Create your first collection to organize your requests!
                  </p>
                </div>
              )}
            </div>
          </ScrollFloat>
        </div>
      </div>
    </>
  )
}

export default DashboardPage
