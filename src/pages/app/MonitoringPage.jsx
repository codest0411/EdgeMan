import { useState, useEffect } from 'react'
import { Plus, Activity, AlertTriangle, CheckCircle, Clock, TrendingUp, TrendingDown } from 'lucide-react'
import { Helmet } from 'react-helmet-async'
import ScrollFloat from '../../components/animations/ScrollFloat'

const MonitoringPage = () => {
  const [monitors, setMonitors] = useState([])
  const [stats, setStats] = useState({})
  const [isLoading, setIsLoading] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newMonitor, setNewMonitor] = useState({ name: '', url: '', method: 'GET', interval: 60 })

  // Load monitors from localStorage
  useEffect(() => {
    const savedMonitors = localStorage.getItem('edgeman_monitors')
    if (savedMonitors) {
      setMonitors(JSON.parse(savedMonitors))
    }
  }, [])

  // Save monitors to localStorage and calculate stats
  useEffect(() => {
    localStorage.setItem('edgeman_monitors', JSON.stringify(monitors))
    
    // Calculate stats
    const totalMonitors = monitors.length
    const activeMonitors = monitors.filter(m => m.isActive).length
    const upMonitors = monitors.filter(m => m.status === 'up').length
    const downMonitors = monitors.filter(m => m.status === 'down').length
    const avgUptime = monitors.length > 0 ? monitors.reduce((sum, m) => sum + (m.uptime || 0), 0) / monitors.length : 0
    const avgResponseTime = monitors.length > 0 ? monitors.reduce((sum, m) => sum + (m.avgResponseTime || 0), 0) / monitors.length : 0
    
    setStats({
      totalMonitors,
      activeMonitors,
      upMonitors,
      downMonitors,
      avgUptime: Math.round(avgUptime * 100) / 100,
      avgResponseTime: Math.round(avgResponseTime)
    })
  }, [monitors])

  const handleCreateMonitor = () => {
    if (newMonitor.name.trim() && newMonitor.url.trim()) {
      const monitor = {
        id: Date.now(),
        name: newMonitor.name.trim(),
        url: newMonitor.url.trim(),
        method: newMonitor.method,
        interval: newMonitor.interval,
        status: 'unknown',
        uptime: 0,
        avgResponseTime: 0,
        lastCheck: new Date().toISOString(),
        isActive: true,
        createdAt: new Date().toISOString()
      }
      setMonitors(prev => [...prev, monitor])
      setNewMonitor({ name: '', url: '', method: 'GET', interval: 60 })
      setShowCreateModal(false)
    }
  }

  const handleDeleteMonitor = (id) => {
    if (window.confirm('Are you sure you want to delete this monitor?')) {
      setMonitors(prev => prev.filter(m => m.id !== id))
    }
  }

  const handleToggleMonitor = (id) => {
    setMonitors(prev => prev.map(m => 
      m.id === id ? { ...m, isActive: !m.isActive } : m
    ))
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'up':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'down':
        return <AlertTriangle className="w-5 h-5 text-red-500" />
      default:
        return <Clock className="w-5 h-5 text-gray-500" />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'up':
        return 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20'
      case 'down':
        return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20'
      default:
        return 'text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-900/20'
    }
  }

  const formatInterval = (seconds) => {
    if (seconds < 60) return `${seconds}s`
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m`
    return `${Math.floor(seconds / 3600)}h`
  }

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString()
  }

  return (
    <>
      <Helmet>
        <title>Monitoring | EdgeMan</title>
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">API Monitoring</h1>
            <p className="text-gray-600 dark:text-gray-400">Monitor your APIs for uptime and performance</p>
          </div>
          <button 
            onClick={() => setShowCreateModal(true)}
            className="btn-primary mt-4 sm:mt-0"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Monitor
          </button>
        </div>

        {/* Stats Overview */}
        {!isLoading && (
          <ScrollFloat animationDuration={1}>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Total</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalMonitors}</p>
                  </div>
                  <Activity className="w-8 h-8 text-gray-400" />
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Active</p>
                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.activeMonitors}</p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-blue-400" />
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Up</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.upMonitors}</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-400" />
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Down</p>
                    <p className="text-2xl font-bold text-red-600 dark:text-red-400">{stats.downMonitors}</p>
                  </div>
                  <TrendingDown className="w-8 h-8 text-red-400" />
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Avg Uptime</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.avgUptime}%</p>
                  </div>
                  <Activity className="w-8 h-8 text-gray-400" />
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Avg Response</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.avgResponseTime}ms</p>
                  </div>
                  <Clock className="w-8 h-8 text-gray-400" />
                </div>
              </div>
            </div>
          </ScrollFloat>
        )}

        {/* Monitors List */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 animate-pulse">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-1/4"></div>
                  <div className="h-6 bg-gray-300 dark:bg-gray-600 rounded w-16"></div>
                </div>
                <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded w-full mb-2"></div>
                <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {monitors.map((monitor, index) => (
              <ScrollFloat key={monitor.id} animationDuration={1} delay={index * 0.1}>
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-shadow duration-200">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      {getStatusIcon(monitor.status)}
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">{monitor.name}</h3>
                        <p className="text-sm font-mono text-gray-600 dark:text-gray-400">{monitor.url}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(monitor.status)}`}>
                        {monitor.status.toUpperCase()}
                      </span>
                      {!monitor.isActive && (
                        <span className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded">
                          Paused
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Method</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{monitor.method}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Interval</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{formatInterval(monitor.interval)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Uptime</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{monitor.uptime}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Avg Response</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{monitor.avgResponseTime}ms</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      Last check: {formatTimestamp(monitor.lastCheck)}
                    </span>
                    <div className="flex space-x-2">
                      <button className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300">
                        View Logs
                      </button>
                      <button className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300">
                        Edit
                      </button>
                      <button className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300">
                        {monitor.isActive ? 'Pause' : 'Resume'}
                      </button>
                    </div>
                  </div>
                </div>
              </ScrollFloat>
            ))}
          </div>
        )}

        {monitors.length === 0 && !isLoading && (
          <div className="text-center py-12">
            <Activity className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No monitors found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Create your first monitor to start tracking API uptime and performance
            </p>
            <button className="btn-primary">
              <Plus className="w-4 h-4 mr-2" />
              Create Monitor
            </button>
          </div>
        )}
      </div>
    </>
  )
}

export default MonitoringPage
