import { useState, useEffect } from 'react'
import { Clock, Search, Filter, Download, Trash2, RotateCcw } from 'lucide-react'
import { Helmet } from 'react-helmet-async'
import ScrollFloat from '../../components/animations/ScrollFloat'
import { supabase } from '../../lib/supabase'
import { useAuthStore } from '../../stores/authStore'
import toast from 'react-hot-toast'

const HistoryPage = () => {
  const { user } = useAuthStore()
  const [history, setHistory] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterMethod, setFilterMethod] = useState('all')
  const [isLoading, setIsLoading] = useState(true)

  // Load request history from Supabase
  const loadHistory = async () => {
    if (!user?.id) return
    
    try {
      setIsLoading(true)
      const { data, error } = await supabase
        .from('request_history')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(100)
      
      if (error) throw error
      
      // Transform data to match expected format
      const transformedHistory = data.map(item => ({
        id: item.id,
        method: item.method,
        url: item.url,
        status: item.response_status,
        responseTime: item.response_time,
        timestamp: item.created_at,
        name: item.request_name || `${item.method} ${item.url}`,
        success: item.response_status >= 200 && item.response_status < 400
      }))
      
      setHistory(transformedHistory)
      console.log('✅ History loaded from Supabase:', transformedHistory.length)
    } catch (error) {
      console.error('Error loading history:', error)
      toast.error('Failed to load request history')
    } finally {
      setIsLoading(false)
    }
  }
  
  useEffect(() => {
    loadHistory()
  }, [user])

  const handleDeleteRequest = async (id) => {
    if (!window.confirm('Delete this request from history?')) return
    
    try {
      const { error } = await supabase
        .from('request_history')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)
      
      if (error) throw error
      
      setHistory(prev => prev.filter(item => item.id !== id))
      toast.success('Request deleted from history')
    } catch (error) {
      console.error('Error deleting request:', error)
      toast.error('Failed to delete request')
    }
  }

  const handleReplayRequest = (request) => {
    // In a real app, this would navigate to the request builder with the request data
    alert(`Replaying ${request.method} ${request.url}`)
  }

  const handleClearAll = async () => {
    if (!window.confirm('Clear all request history? This cannot be undone.')) return
    
    try {
      const { error } = await supabase
        .from('request_history')
        .delete()
        .eq('user_id', user.id)
      
      if (error) throw error
      
      setHistory([])
      toast.success('All request history cleared')
    } catch (error) {
      console.error('Error clearing history:', error)
      toast.error('Failed to clear history')
    }
  }

  const handleExport = () => {
    const dataStr = JSON.stringify(history, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `edgeman-history-${new Date().toISOString().split('T')[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const getMethodColor = (method) => {
    const colors = {
      'GET': 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
      'POST': 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400',
      'PUT': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400',
      'DELETE': 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400',
      'PATCH': 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400'
    }
    return colors[method] || 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
  }

  const getStatusColor = (status) => {
    if (status >= 200 && status < 300) return 'text-green-600 dark:text-green-400'
    if (status >= 300 && status < 400) return 'text-yellow-600 dark:text-yellow-400'
    if (status >= 400 && status < 500) return 'text-red-600 dark:text-red-400'
    if (status >= 500) return 'text-red-700 dark:text-red-500'
    return 'text-gray-600 dark:text-gray-400'
  }

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString()
  }

  const filteredHistory = history.filter(item => {
    const matchesSearch = item.url.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (item.collection && item.collection.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesMethod = filterMethod === 'all' || item.method === filterMethod
    return matchesSearch && matchesMethod
  })

  return (
    <>
      <Helmet>
        <title>History | EdgeMan</title>
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Request History</h1>
            <p className="text-gray-600 dark:text-gray-400">View and manage your API request history</p>
          </div>
          <div className="flex space-x-3 mt-4 sm:mt-0">
            <button 
              onClick={handleExport}
              className="btn-ghost"
              disabled={history.length === 0}
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </button>
            <button 
              onClick={handleClearAll}
              className="btn-ghost text-red-600 dark:text-red-400"
              disabled={history.length === 0}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear All
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search requests..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={filterMethod}
              onChange={(e) => setFilterMethod(e.target.value)}
              className="border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="all">All Methods</option>
              <option value="GET">GET</option>
              <option value="POST">POST</option>
              <option value="PUT">PUT</option>
              <option value="DELETE">DELETE</option>
              <option value="PATCH">PATCH</option>
            </select>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading request history...</p>
          </div>
        )}
        
        {/* History List */}
        {!isLoading && (
          <div className="space-y-2">
            {filteredHistory.map((item, index) => (
            <ScrollFloat key={item.id} animationDuration={1} delay={index * 0.05}>
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3 hover:shadow-md transition-shadow duration-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3 flex-1">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getMethodColor(item.method)}`}>
                      {item.method}
                    </span>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-sm text-gray-900 dark:text-white truncate">
                          {item.url}
                        </span>
                        {item.collection && (
                          <span className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded">
                            {item.collection}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-3 mt-1 text-xs text-gray-500 dark:text-gray-400">
                        <span className="flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {formatTimestamp(item.timestamp)}
                        </span>
                        <span>{item.responseTime}ms</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <span className={`font-medium text-sm ${getStatusColor(item.status)}`}>
                      {item.status}
                    </span>
                    
                    <div className="flex space-x-1">
                      <button 
                        onClick={() => handleReplayRequest(item)}
                        className="text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 p-1"
                        title="Replay request"
                      >
                        <RotateCcw className="w-3 h-3" />
                      </button>
                      <button 
                        onClick={() => handleDeleteRequest(item.id)}
                        className="text-gray-400 hover:text-red-600 dark:hover:text-red-400 p-1"
                        title="Delete from history"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollFloat>
          ))}
          </div>
        )}

        {filteredHistory.length === 0 && !isLoading && (
          <div className="text-center py-12">
            <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No requests found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {searchTerm || filterMethod !== 'all' 
                ? 'Try adjusting your search or filter criteria' 
                : 'Your request history will appear here after you make API calls'
              }
            </p>
            {(searchTerm || filterMethod !== 'all') && (
              <button 
                onClick={() => {
                  setSearchTerm('')
                  setFilterMethod('all')
                }}
                className="btn-ghost"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}
      </div>
    </>
  )
}

export default HistoryPage
