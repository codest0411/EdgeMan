import { useState, useEffect } from 'react'
import { Activity, TrendingUp, TrendingDown, BarChart3, PieChart, Users, Globe, Server, Database } from 'lucide-react'
import { Helmet } from 'react-helmet-async'
import { supabase } from '../../lib/supabase'
import toast from 'react-hot-toast'

const SystemAnalyticsPage = () => {
  const [analytics, setAnalytics] = useState({})
  const [timeRange, setTimeRange] = useState('7d')
  const [isLoading, setIsLoading] = useState(false)

  const loadAnalytics = async () => {
    try {
      setIsLoading(true)
      
      // Get date range for filtering
      const now = new Date()
      const daysBack = timeRange === '1d' ? 1 : timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90
      const startDate = new Date(now.getTime() - (daysBack * 24 * 60 * 60 * 1000))
      
      // Get real data from Supabase
      const [usersResult, messagesResult, collectionsResult, historyResult, monitorsResult] = await Promise.all([
        supabase.from('profiles').select('*').gte('created_at', startDate.toISOString()),
        supabase.from('contact_messages').select('*').gte('created_at', startDate.toISOString()),
        supabase.from('collections').select('*').gte('created_at', startDate.toISOString()),
        supabase.from('request_history').select('*').gte('created_at', startDate.toISOString()),
        supabase.from('monitors').select('*').gte('created_at', startDate.toISOString())
      ])
      
      const users = usersResult.data || []
      const messages = messagesResult.data || []
      const collections = collectionsResult.data || []
      const history = historyResult.data || []
      const monitors = monitorsResult.data || []
    
      // Calculate real analytics metrics
      const totalRequests = history.length
      const successfulRequests = history.filter(h => h.response_status >= 200 && h.response_status < 400).length
      const failedRequests = history.filter(h => h.response_status >= 400).length
      const avgResponseTime = totalRequests > 0 
        ? history.reduce((sum, h) => sum + (h.response_time || 0), 0) / totalRequests 
        : 0

      // Request methods breakdown
      const methodStats = history.reduce((acc, req) => {
        acc[req.method] = (acc[req.method] || 0) + 1
        return acc
      }, {})
      
      // User growth
      const newUsers = users.length
      const adminUsers = users.filter(u => u.role === 'admin').length
      
      // Message statistics
      const totalMessages = messages.length
      const newMessages = messages.filter(m => m.status === 'new').length
      const solvedMessages = messages.filter(m => m.status === 'solved').length

      // Status code breakdown
      const statusStats = history.reduce((acc, req) => {
        const statusRange = Math.floor((req.response_status || 0) / 100) * 100
        const key = `${statusRange}xx`
        acc[key] = (acc[key] || 0) + 1
        return acc
      }, {})

      // Daily request trends
      const dailyTrends = []
      for (let i = daysBack - 1; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        const dayRequests = history.filter(h => {
          const reqDate = new Date(h.created_at)
          return reqDate.toDateString() === date.toDateString()
        }).length
        dailyTrends.push({
          date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          requests: dayRequests
        })
      }
      
      // Monitor statistics
      const activeMonitors = monitors.filter(m => m.is_active).length
      const upMonitors = monitors.filter(m => m.status === 'up').length

      setAnalytics({
        totalRequests,
        successfulRequests,
        failedRequests,
        successRate: totalRequests > 0 ? (successfulRequests / totalRequests) * 100 : 0,
        avgResponseTime: Math.round(avgResponseTime),
        totalUsers: newUsers,
        adminUsers,
        totalMessages,
        newMessages,
        solvedMessages,
        totalCollections: collections.length,
        totalMonitors: monitors.length,
        activeMonitors,
        upMonitors,
        methodStats,
        statusStats,
        dailyTrends
      })
      
    } catch (error) {
      console.error('Error loading analytics:', error)
      toast.error('Failed to load analytics data')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadAnalytics()
  }, [timeRange])

  const getStatusColor = (status) => {
    if (status.includes('2')) return 'text-green-600 dark:text-green-400'
    if (status.includes('3')) return 'text-blue-600 dark:text-blue-400'
    if (status.includes('4')) return 'text-yellow-600 dark:text-yellow-400'
    if (status.includes('5')) return 'text-red-600 dark:text-red-400'
    return 'text-gray-600 dark:text-gray-400'
  }

  const getMethodColor = (method) => {
    switch (method) {
      case 'GET': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
      case 'POST': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400'
      case 'PUT': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
      case 'DELETE': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
    }
  }

  return (
    <>
      <Helmet>
        <title>System Analytics | Admin Panel</title>
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
              <BarChart3 className="w-6 h-6 mr-2 text-red-600" />
              System Analytics
            </h1>
            <p className="text-gray-600 dark:text-gray-400">Monitor system performance and usage statistics</p>
          </div>
          <select 
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="mt-4 sm:mt-0 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-3 py-2 focus:ring-2 focus:ring-red-500 focus:border-red-500"
          >
            <option value="1d">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Total Requests</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">{analytics.totalRequests}</p>
              </div>
              <Activity className="w-6 h-6 text-blue-500" />
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Success Rate</p>
                <p className="text-lg font-bold text-green-600 dark:text-green-400">{Math.round(analytics.successRate)}%</p>
              </div>
              <TrendingUp className="w-6 h-6 text-green-500" />
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Avg Response</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">{analytics.avgResponseTime}ms</p>
              </div>
              <Server className="w-6 h-6 text-purple-500" />
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Active Monitors</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">{analytics.activeMonitors}/{analytics.totalMonitors}</p>
              </div>
              <Globe className="w-6 h-6 text-orange-500" />
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Request Trends */}
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-red-600" />
              Request Trends
            </h2>
            <div className="space-y-3">
              {analytics.dailyTrends?.map((day, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">{day.date}</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-32 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-red-600 h-2 rounded-full" 
                        style={{ width: `${Math.min((day.requests / Math.max(...(analytics.dailyTrends?.map(d => d.requests) || [1]))) * 100, 100)}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-gray-900 dark:text-white w-8 text-right">{day.requests}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* HTTP Methods */}
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <PieChart className="w-5 h-5 mr-2 text-red-600" />
              HTTP Methods
            </h2>
            <div className="space-y-3">
              {Object.entries(analytics.methodStats || {}).map(([method, count]) => (
                <div key={method} className="flex items-center justify-between">
                  <span className={`px-2 py-1 text-xs font-medium rounded ${getMethodColor(method)}`}>
                    {method}
                  </span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-red-600 h-2 rounded-full" 
                        style={{ width: `${(count / analytics.totalRequests) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-gray-900 dark:text-white w-8 text-right">{count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Status Codes & System Resources */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Status Codes */}
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <Activity className="w-5 h-5 mr-2 text-red-600" />
              Response Status Codes
            </h2>
            <div className="space-y-3">
              {Object.entries(analytics.statusStats || {}).map(([status, count]) => (
                <div key={status} className="flex items-center justify-between">
                  <span className={`text-sm font-medium ${getStatusColor(status)}`}>
                    {status}
                  </span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          status.includes('2') ? 'bg-green-500' :
                          status.includes('3') ? 'bg-blue-500' :
                          status.includes('4') ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${(count / analytics.totalRequests) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-gray-900 dark:text-white w-8 text-right">{count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* System Resources */}
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <Database className="w-5 h-5 mr-2 text-red-600" />
              System Resources
            </h2>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600 dark:text-gray-400">Collections</span>
                  <span className="text-gray-900 dark:text-white">{analytics.totalCollections}</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '75%' }}></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600 dark:text-gray-400">Environments</span>
                  <span className="text-gray-900 dark:text-white">{analytics.totalEnvironments}</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div className="bg-green-600 h-2 rounded-full" style={{ width: '60%' }}></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600 dark:text-gray-400">Storage Used</span>
                  <span className="text-gray-900 dark:text-white">2.4 GB / 10 GB</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div className="bg-yellow-600 h-2 rounded-full" style={{ width: '24%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Export Actions */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Export Analytics</h2>
          <div className="flex flex-wrap gap-3">
            <button 
              onClick={() => alert('Exporting CSV report...')}
              className="btn-ghost text-sm"
            >
              Export CSV Report
            </button>
            <button 
              onClick={() => alert('Exporting PDF report...')}
              className="btn-ghost text-sm"
            >
              Export PDF Report
            </button>
            <button 
              onClick={() => alert('Scheduling weekly report...')}
              className="btn-primary text-sm"
            >
              Schedule Weekly Report
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export default SystemAnalyticsPage
