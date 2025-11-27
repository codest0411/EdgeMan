import { useState, useEffect } from 'react'
import { 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Clock, 
  TrendingUp, 
  TrendingDown,
  RefreshCw,
  Play,
  Pause,
  Plus,
  Edit,
  Trash2,
  BarChart3
} from 'lucide-react'
import { Helmet } from 'react-helmet-async'
import { supabase } from '../../lib/supabase'
import { useAuthStore } from '../../stores/authStore'
import toast from 'react-hot-toast'

const AdminMonitoringPage = () => {
  const { user } = useAuthStore()
  const [monitors, setMonitors] = useState([])
  const [stats, setStats] = useState({
    totalMonitors: 0,
    activeMonitors: 0,
    failingMonitors: 0,
    avgResponseTime: 0
  })
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newMonitor, setNewMonitor] = useState({
    name: '',
    url: '',
    method: 'GET',
    interval: 300, // 5 minutes
    timeout: 30,
    enabled: true
  })

  useEffect(() => {
    loadMonitors()
  }, [])

  const loadMonitors = async () => {
    if (!user?.id) return
    
    try {
      // Load monitors from Supabase
      const { data, error } = await supabase
        .from('monitors')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      
      const monitors = data || []
      setMonitors(monitors)
      
      // Calculate real stats
      const totalMonitors = monitors.length
      const activeMonitors = monitors.filter(m => m.is_active).length
      const failingMonitors = monitors.filter(m => m.status === 'down').length
      const avgResponseTime = monitors.length > 0 
        ? monitors.reduce((acc, m) => acc + (m.response_time || 0), 0) / monitors.length 
        : 0

      setStats({
        totalMonitors,
        activeMonitors,
        failingMonitors,
        avgResponseTime: Math.round(avgResponseTime)
      })
      
      console.log('✅ Monitors loaded from Supabase:', monitors.length)
    } catch (error) {
      console.error('Error loading monitors:', error)
      toast.error('Failed to load monitors')
    }
  }

  const handleCreateMonitor = async () => {
    if (!newMonitor.name || !newMonitor.url || !user?.id) {
      toast.error('Please fill in all required fields')
      return
    }

    try {
      // Create monitor in Supabase
      const { data, error } = await supabase
        .from('monitors')
        .insert({
          user_id: user.id,
          name: newMonitor.name,
          url: newMonitor.url,
          method: newMonitor.method,
          check_interval: newMonitor.interval,
          timeout: newMonitor.timeout,
          is_active: newMonitor.enabled,
          status: 'pending'
        })
        .select()
        .single()
      
      if (error) throw error
      
      toast.success('Monitor created successfully')
      setShowCreateModal(false)
      setNewMonitor({
        name: '',
        url: '',
        method: 'GET',
        interval: 300,
        timeout: 30,
        enabled: true
      })
      
      // Reload monitors
      loadMonitors()
    } catch (error) {
      console.error('Error creating monitor:', error)
      toast.error('Failed to create monitor')
    }
  }

  const toggleMonitor = async (id) => {
    try {
      const monitor = monitors.find(m => m.id === id)
      if (!monitor) return
      
      const { error } = await supabase
        .from('monitors')
        .update({ is_active: !monitor.is_active })
        .eq('id', id)
        .eq('user_id', user.id)
      
      if (error) throw error
      
      toast.success(`Monitor ${monitor.is_active ? 'disabled' : 'enabled'}`)
      loadMonitors()
    } catch (error) {
      console.error('Error toggling monitor:', error)
      toast.error('Failed to toggle monitor')
    }
  }

  const deleteMonitor = async (id) => {
    if (!window.confirm('Are you sure you want to delete this monitor?')) return
    
    try {
      const { error } = await supabase
        .from('monitors')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)
      
      if (error) throw error
      
      toast.success('Monitor deleted successfully')
      loadMonitors()
    } catch (error) {
      console.error('Error deleting monitor:', error)
      toast.error('Failed to delete monitor')
    }
  }

  const runCheck = async (monitor) => {
    try {
      const startTime = Date.now()
      const response = await fetch(monitor.url, {
        method: monitor.method,
        timeout: monitor.timeout * 1000
      })
      const endTime = Date.now()
      const responseTime = endTime - startTime

      const updatedMonitors = monitors.map(m => 
        m.id === monitor.id 
          ? {
              ...m,
              status: response.ok ? 'healthy' : 'failing',
              lastCheck: new Date().toISOString(),
              lastResponseTime: responseTime
            }
          : m
      )
      
      setMonitors(updatedMonitors)
      localStorage.setItem('edgeman_monitors', JSON.stringify(updatedMonitors))
    } catch (error) {
      const updatedMonitors = monitors.map(m => 
        m.id === monitor.id 
          ? {
              ...m,
              status: 'failing',
              lastCheck: new Date().toISOString(),
              lastResponseTime: null
            }
          : m
      )
      
      setMonitors(updatedMonitors)
      localStorage.setItem('edgeman_monitors', JSON.stringify(updatedMonitors))
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'healthy': return 'text-green-600 bg-green-100 dark:bg-green-900/20 dark:text-green-400'
      case 'failing': return 'text-red-600 bg-red-100 dark:bg-red-900/20 dark:text-red-400'
      case 'pending': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20 dark:text-yellow-400'
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20 dark:text-gray-400'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'healthy': return <CheckCircle className="w-4 h-4" />
      case 'failing': return <XCircle className="w-4 h-4" />
      case 'pending': return <Clock className="w-4 h-4" />
      default: return <AlertTriangle className="w-4 h-4" />
    }
  }

  return (
    <>
      <Helmet>
        <title>API Monitoring | EdgeMan Admin</title>
        <meta name="description" content="Monitor API endpoints and system health" />
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">API Monitoring</h1>
            <p className="text-gray-600 dark:text-gray-400">Monitor API endpoints and track system health</p>
          </div>
          <div className="flex space-x-3 mt-4 sm:mt-0">
            <button
              onClick={() => loadMonitors()}
              className="btn-ghost flex items-center"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary flex items-center"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Monitor
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Monitors</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalMonitors}</p>
              </div>
              <BarChart3 className="w-8 h-8 text-blue-500" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Active</p>
                <p className="text-2xl font-bold text-green-600">{stats.activeMonitors}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Failing</p>
                <p className="text-2xl font-bold text-red-600">{stats.failingMonitors}</p>
              </div>
              <XCircle className="w-8 h-8 text-red-500" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Avg Response</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.avgResponseTime}ms</p>
              </div>
              <Clock className="w-8 h-8 text-purple-500" />
            </div>
          </div>
        </div>

        {/* Monitors List */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Monitors</h2>
          </div>
          
          {monitors.length > 0 ? (
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {monitors.map((monitor) => (
                <div key={monitor.id} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getStatusColor(monitor.status)}`}>
                        {getStatusIcon(monitor.status)}
                        <span className="capitalize">{monitor.status}</span>
                      </div>
                      
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white">{monitor.name}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{monitor.url}</p>
                        <div className="flex items-center space-x-4 mt-1">
                          <span className="text-xs text-gray-500">
                            Method: {monitor.method}
                          </span>
                          <span className="text-xs text-gray-500">
                            Interval: {monitor.interval}s
                          </span>
                          {monitor.lastCheck && (
                            <span className="text-xs text-gray-500">
                              Last check: {new Date(monitor.lastCheck).toLocaleString()}
                            </span>
                          )}
                          {monitor.lastResponseTime && (
                            <span className="text-xs text-gray-500">
                              Response: {monitor.lastResponseTime}ms
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => runCheck(monitor)}
                        className="p-2 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
                        title="Run Check"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                      
                      <button
                        onClick={() => toggleMonitor(monitor.id)}
                        className={`p-2 ${monitor.enabled ? 'text-green-600 hover:text-green-700' : 'text-gray-400 hover:text-green-600'}`}
                        title={monitor.enabled ? 'Disable' : 'Enable'}
                      >
                        {monitor.enabled ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </button>
                      
                      <button
                        onClick={() => deleteMonitor(monitor.id)}
                        className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center">
              <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No monitors configured</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Start monitoring your APIs by creating your first monitor
              </p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="btn-primary"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Monitor
              </button>
            </div>
          )}
        </div>

        {/* Create Monitor Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Create New Monitor</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Monitor Name *
                  </label>
                  <input
                    type="text"
                    value={newMonitor.name}
                    onChange={(e) => setNewMonitor(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="API Health Check"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    URL *
                  </label>
                  <input
                    type="url"
                    value={newMonitor.url}
                    onChange={(e) => setNewMonitor(prev => ({ ...prev, url: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="https://api.example.com/health"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Method
                    </label>
                    <select
                      value={newMonitor.method}
                      onChange={(e) => setNewMonitor(prev => ({ ...prev, method: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    >
                      <option value="GET">GET</option>
                      <option value="POST">POST</option>
                      <option value="HEAD">HEAD</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Interval (seconds)
                    </label>
                    <input
                      type="number"
                      value={newMonitor.interval}
                      onChange={(e) => setNewMonitor(prev => ({ ...prev, interval: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      min="60"
                    />
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateMonitor}
                  className="btn-primary"
                >
                  Create Monitor
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

export default AdminMonitoringPage
