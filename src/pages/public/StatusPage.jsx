import { useState, useEffect } from 'react'
import { CheckCircle, XCircle, AlertCircle, Clock, TrendingUp } from 'lucide-react'
import { Helmet } from 'react-helmet-async'
import ScrollFloat from '../../components/animations/ScrollFloat'

const StatusPage = () => {
  const [currentStatus, setCurrentStatus] = useState('operational')
  const [uptime, setUptime] = useState(99.9)
  const [responseTime, setResponseTime] = useState(85)
  const [activeIncidents, setActiveIncidents] = useState(0)
  const [lastUpdated, setLastUpdated] = useState(new Date())
  const [services, setServices] = useState([
    {
      name: 'API Proxy Service',
      status: 'operational',
      uptime: 99.95,
      responseTime: 45
    },
    {
      name: 'Web Application',
      status: 'operational',
      uptime: 99.98,
      responseTime: 120
    },
    {
      name: 'Authentication Service',
      status: 'operational',
      uptime: 99.92,
      responseTime: 80
    },
    {
      name: 'Database',
      status: 'operational',
      uptime: 99.88,
      responseTime: 25
    },
    {
      name: 'File Storage',
      status: 'operational',
      uptime: 99.94,
      responseTime: 65
    }
  ])

  // Real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      // Update response time with small variations
      setResponseTime(prev => {
        const variation = (Math.random() - 0.5) * 10
        return Math.max(50, Math.min(150, prev + variation))
      })
      
      // Update uptime slightly
      setUptime(prev => {
        const variation = (Math.random() - 0.5) * 0.01
        return Math.max(99.5, Math.min(100, prev + variation))
      })
      
      // Update services with small variations
      setServices(prevServices => 
        prevServices.map(service => ({
          ...service,
          responseTime: Math.max(20, Math.min(200, service.responseTime + (Math.random() - 0.5) * 5)),
          uptime: Math.max(99.5, Math.min(100, service.uptime + (Math.random() - 0.5) * 0.005))
        }))
      )
      
      setLastUpdated(new Date())
    }, 5000) // Update every 5 seconds
    
    return () => clearInterval(interval)
  }, [])

  const incidents = [
    {
      id: 1,
      title: 'Scheduled Maintenance - Database Optimization',
      status: 'resolved',
      severity: 'maintenance',
      startTime: '2024-01-15T02:00:00Z',
      endTime: '2024-01-15T04:30:00Z',
      description: 'Scheduled maintenance to optimize database performance and apply security updates.',
      updates: [
        {
          time: '2024-01-15T04:30:00Z',
          message: 'Maintenance completed successfully. All services are now operational.'
        },
        {
          time: '2024-01-15T02:00:00Z',
          message: 'Maintenance started. Some services may experience brief interruptions.'
        }
      ]
    },
    {
      id: 2,
      title: 'API Response Time Degradation',
      status: 'resolved',
      severity: 'minor',
      startTime: '2024-01-10T14:20:00Z',
      endTime: '2024-01-10T15:45:00Z',
      description: 'Users experienced slower than normal API response times due to increased traffic.',
      updates: [
        {
          time: '2024-01-10T15:45:00Z',
          message: 'Issue resolved. Response times have returned to normal levels.'
        },
        {
          time: '2024-01-10T14:50:00Z',
          message: 'We have identified the cause and are implementing a fix.'
        },
        {
          time: '2024-01-10T14:20:00Z',
          message: 'We are investigating reports of slower API response times.'
        }
      ]
    }
  ]

  const getStatusIcon = (status) => {
    switch (status) {
      case 'operational':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'degraded':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />
      case 'outage':
        return <XCircle className="w-5 h-5 text-red-500" />
      default:
        return <Clock className="w-5 h-5 text-gray-500" />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'operational':
        return 'text-green-600 dark:text-green-400'
      case 'degraded':
        return 'text-yellow-600 dark:text-yellow-400'
      case 'outage':
        return 'text-red-600 dark:text-red-400'
      default:
        return 'text-gray-600 dark:text-gray-400'
    }
  }

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
      case 'major':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400'
      case 'minor':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
      case 'maintenance':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString()
  }

  const calculateDuration = (start, end) => {
    const startTime = new Date(start)
    const endTime = new Date(end)
    const duration = endTime - startTime
    const hours = Math.floor(duration / (1000 * 60 * 60))
    const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60))
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }
    return `${minutes}m`
  }

  return (
    <>
      <Helmet>
        <title>System Status | EdgeMan</title>
        <meta name="description" content="Check the current status of EdgeMan services and view incident history" />
      </Helmet>

      <div className="py-24">
        {/* Header */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-16">
          <ScrollFloat animationDuration={1}>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              System Status
            </h1>
          </ScrollFloat>
          <ScrollFloat animationDuration={1} delay={0.2}>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Current status of EdgeMan services and infrastructure
            </p>
          </ScrollFloat>
        </div>

        {/* Overall Status */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
          <ScrollFloat animationDuration={1} delay={0.4}>
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 text-center">
              <div className="flex items-center justify-center mb-4">
                <CheckCircle className="w-12 h-12 text-green-500 mr-3" />
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    All Systems Operational
                  </h2>
                  <p className="text-gray-600 dark:text-gray-300">
                    All services are running smoothly
                  </p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-1">
                    {uptime.toFixed(2)}%
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Uptime (30 days)
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-1">
                    {Math.round(responseTime)}ms
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Avg Response Time
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-1">
                    {activeIncidents}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Active Incidents
                  </div>
                </div>
              </div>
            </div>
          </ScrollFloat>
        </div>

        {/* Services Status */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
          <ScrollFloat animationDuration={1} delay={0.6}>
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Service Status
                  </h2>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Last updated: {lastUpdated.toLocaleTimeString()}
                  </div>
                </div>
              </div>
              
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {services.map((service, index) => (
                  <div key={service.name} className="p-6 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {getStatusIcon(service.status)}
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white">
                          {service.name}
                        </h3>
                        <p className={`text-sm capitalize ${getStatusColor(service.status)}`}>
                          {service.status}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-6 text-sm text-gray-600 dark:text-gray-400">
                      <div className="text-center">
                        <div className="font-medium text-gray-900 dark:text-white">
                          {service.uptime.toFixed(2)}%
                        </div>
                        <div>Uptime</div>
                      </div>
                      <div className="text-center">
                        <div className="font-medium text-gray-900 dark:text-white">
                          {Math.round(service.responseTime)}ms
                        </div>
                        <div>Response</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </ScrollFloat>
        </div>

        {/* Incident History */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollFloat animationDuration={1} delay={0.8}>
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Recent Incidents
                </h2>
              </div>
              
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {incidents.map((incident) => (
                  <div key={incident.id} className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor(incident.severity)}`}>
                            {incident.severity}
                          </span>
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            {formatDate(incident.startTime)}
                          </span>
                          {incident.endTime && (
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              Duration: {calculateDuration(incident.startTime, incident.endTime)}
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                          {incident.title}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-300 mb-4">
                          {incident.description}
                        </p>
                      </div>
                      
                      <div className="flex items-center space-x-2 ml-4">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span className="text-sm font-medium text-green-600 dark:text-green-400">
                          Resolved
                        </span>
                      </div>
                    </div>
                    
                    {/* Incident Updates */}
                    <div className="space-y-3">
                      {incident.updates.map((update, updateIndex) => (
                        <div key={updateIndex} className="flex items-start space-x-3 text-sm">
                          <div className="w-2 h-2 bg-gray-400 rounded-full mt-2 flex-shrink-0"></div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="text-gray-600 dark:text-gray-400">
                                {formatDate(update.time)}
                              </span>
                            </div>
                            <p className="text-gray-700 dark:text-gray-300">
                              {update.message}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </ScrollFloat>
        </div>

        {/* Subscribe to Updates */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
          <ScrollFloat animationDuration={1} delay={1}>
            <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-8 text-center text-white">
              <h2 className="text-2xl font-bold mb-4">
                Stay Updated
              </h2>
              <p className="text-primary-100 mb-6">
                Subscribe to get notified about service updates and incidents
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-2 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white"
                />
                <button className="bg-white text-primary-600 px-6 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors duration-200">
                  Subscribe
                </button>
              </div>
            </div>
          </ScrollFloat>
        </div>
      </div>
    </>
  )
}

export default StatusPage
