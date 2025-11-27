import { useState, useEffect } from 'react'
import { Users, Activity, Database, Shield, Settings, TrendingUp, AlertTriangle } from 'lucide-react'
import { Helmet } from 'react-helmet-async'
import ScrollFloat from '../../components/animations/ScrollFloat'

const AdminPage = () => {
  const [stats, setStats] = useState({})
  const [users, setUsers] = useState([])
  const [systemHealth, setSystemHealth] = useState({})
  const [isLoading, setIsLoading] = useState(false)

  // Calculate real stats from localStorage data
  useEffect(() => {
    const collections = JSON.parse(localStorage.getItem('edgeman_collections') || '[]')
    const environments = JSON.parse(localStorage.getItem('edgeman_environments') || '[]')
    const monitors = JSON.parse(localStorage.getItem('edgeman_monitors') || '[]')
    const history = JSON.parse(localStorage.getItem('edgeman_request_history') || '[]')
    
    // Calculate error rate from history
    const totalRequests = history.length
    const errorRequests = history.filter(h => h.status >= 400).length
    const errorRate = totalRequests > 0 ? (errorRequests / totalRequests) * 100 : 0
    
    // Calculate average response time
    const avgResponseTime = totalRequests > 0 
      ? history.reduce((sum, h) => sum + (h.responseTime || 0), 0) / totalRequests 
      : 0

    setStats({
      totalUsers: 1, // Current user
      activeUsers: 1,
      totalRequests,
      totalCollections: collections.length,
      totalEnvironments: environments.length,
      totalMonitors: monitors.length,
      avgResponseTime: Math.round(avgResponseTime),
      errorRate: Math.round(errorRate * 100) / 100
    })

    // Mock system health (in real app, this would come from actual health checks)
    setSystemHealth({
      database: { status: 'healthy', responseTime: Math.floor(Math.random() * 100) + 20 },
      api: { status: 'healthy', responseTime: Math.floor(Math.random() * 200) + 50 },
      auth: { status: 'healthy', responseTime: Math.floor(Math.random() * 150) + 30 },
      storage: { status: Math.random() > 0.8 ? 'warning' : 'healthy', responseTime: Math.floor(Math.random() * 300) + 100 },
      monitoring: { status: 'healthy', responseTime: Math.floor(Math.random() * 200) + 80 }
    })

    // Current user info (in real app, this would come from auth)
    setUsers([{
      id: 1,
      name: 'Current User',
      email: 'edgeman780@gmail.com',
      role: 'Admin',
      status: 'active',
      lastActive: new Date().toISOString(),
      requestCount: totalRequests
    }])
  }, [])

  const getStatusColor = (status) => {
    switch (status) {
      case 'healthy':
        return 'text-green-600 dark:text-green-400'
      case 'warning':
        return 'text-yellow-600 dark:text-yellow-400'
      case 'error':
        return 'text-red-600 dark:text-red-400'
      default:
        return 'text-gray-600 dark:text-gray-400'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'healthy':
        return <div className="w-2 h-2 bg-green-500 rounded-full"></div>
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />
      case 'error':
        return <div className="w-2 h-2 bg-red-500 rounded-full"></div>
      default:
        return <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
    }
  }

  const getRoleColor = (role) => {
    switch (role) {
      case 'Admin':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
      case 'Pro':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400'
      case 'Free':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
    }
  }

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString()
  }

  return (
    <>
      <Helmet>
        <title>Admin Dashboard | EdgeMan</title>
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-400">System overview and user management</p>
          </div>
          <button className="btn-primary mt-4 sm:mt-0">
            <Settings className="w-4 h-4 mr-2" />
            System Settings
          </button>
        </div>

        {/* Stats Overview */}
        {!isLoading && (
          <ScrollFloat animationDuration={1}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Total Users</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalUsers?.toLocaleString()}</p>
                    <p className="text-sm text-green-600 dark:text-green-400">+12% from last month</p>
                  </div>
                  <Users className="w-8 h-8 text-blue-500" />
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Active Users</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.activeUsers?.toLocaleString()}</p>
                    <p className="text-sm text-green-600 dark:text-green-400">+8% from last month</p>
                  </div>
                  <Activity className="w-8 h-8 text-green-500" />
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Total Requests</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalRequests?.toLocaleString()}</p>
                    <p className="text-sm text-green-600 dark:text-green-400">+25% from last month</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-purple-500" />
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Error Rate</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.errorRate}%</p>
                    <p className="text-sm text-red-600 dark:text-red-400">+0.5% from last month</p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-red-500" />
                </div>
              </div>
            </div>
          </ScrollFloat>
        )}

        {/* System Health */}
        <ScrollFloat animationDuration={1} delay={0.2}>
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">System Health</h2>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {Object.entries(systemHealth).map(([service, health]) => (
                <div key={service} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(health.status)}
                    <span className="text-sm font-medium text-gray-900 dark:text-white capitalize">
                      {service}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-medium ${getStatusColor(health.status)}`}>
                      {health.status}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {health.responseTime}ms
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ScrollFloat>

        {/* Recent Users */}
        <ScrollFloat animationDuration={1} delay={0.4}>
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Users</h2>
              <button className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300">
                View All Users
              </button>
            </div>
            
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center space-x-4 p-3 animate-pulse">
                    <div className="w-10 h-10 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-1/4 mb-2"></div>
                      <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {users.map((user) => (
                  <div key={user.id} className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors duration-200">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/20 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-primary-600 dark:text-primary-400">
                          {user.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{user.name}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{user.email}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getRoleColor(user.role)}`}>
                        {user.role}
                      </span>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {user.requestCount} requests
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {formatTimestamp(user.lastActive)}
                        </p>
                      </div>
                      <div className={`w-2 h-2 rounded-full ${
                        user.status === 'active' ? 'bg-green-500' : 'bg-gray-400'
                      }`}></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </ScrollFloat>

        {/* Quick Actions */}
        <ScrollFloat animationDuration={1} delay={0.6}>
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <button className="flex items-center justify-center space-x-2 p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200">
                <Users className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <span className="text-sm font-medium text-gray-900 dark:text-white">Manage Users</span>
              </button>
              
              <button className="flex items-center justify-center space-x-2 p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200">
                <Database className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <span className="text-sm font-medium text-gray-900 dark:text-white">Database</span>
              </button>
              
              <button className="flex items-center justify-center space-x-2 p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200">
                <Shield className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <span className="text-sm font-medium text-gray-900 dark:text-white">Security</span>
              </button>
              
              <button className="flex items-center justify-center space-x-2 p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200">
                <Settings className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <span className="text-sm font-medium text-gray-900 dark:text-white">Settings</span>
              </button>
            </div>
          </div>
        </ScrollFloat>
      </div>
    </>
  )
}

export default AdminPage
