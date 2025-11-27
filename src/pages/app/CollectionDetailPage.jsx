import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  ArrowLeft, 
  Play, 
  Edit, 
  Trash2, 
  Copy, 
  Clock, 
  CheckCircle, 
  XCircle,
  Globe,
  Code,
  Eye,
  EyeOff
} from 'lucide-react'
import { Helmet } from 'react-helmet-async'
import { supabase } from '../../lib/supabase'
import { useAuthStore } from '../../stores/authStore'
import toast from 'react-hot-toast'

const CollectionDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [collection, setCollection] = useState(null)
  const [selectedRequest, setSelectedRequest] = useState(null)
  const [showResponse, setShowResponse] = useState(false)
  const [isRunning, setIsRunning] = useState(false)
  const [runResponse, setRunResponse] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (user?.id) {
      loadCollection()
    }
  }, [id, user])

  const loadCollection = async () => {
    if (!user?.id || !supabase) {
      setIsLoading(false)
      return
    }
    
    try {
      const { data, error } = await supabase
        .from('collections')
        .select(`
          *,
          collection_items (*)
        `)
        .eq('id', id)
        .eq('user_id', user.id)
        .single()
      
      if (error) throw error
      
      if (data) {
        setCollection(data)
        if (data.collection_items && data.collection_items.length > 0) {
          setSelectedRequest(data.collection_items[0])
        }
        console.log('✅ Collection loaded from Supabase')
      } else {
        toast.error('Collection not found')
        navigate('/collections')
      }
    } catch (error) {
      console.error('Error loading collection:', error)
      toast.error('Failed to load collection')
      navigate('/collections')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteRequest = async (requestId) => {
    if (!window.confirm('Are you sure you want to delete this request?')) return
    
    if (!supabase) {
      toast.error('Database not available')
      return
    }
    
    try {
      const { error } = await supabase
        .from('collection_items')
        .delete()
        .eq('id', requestId)
      
      if (error) throw error
      
      toast.success('Request deleted successfully')
      loadCollection()
      
      if (selectedRequest && selectedRequest.id === requestId) {
        const remaining = collection.collection_items.filter(item => item.id !== requestId)
        setSelectedRequest(remaining.length > 0 ? remaining[0] : null)
      }
    } catch (error) {
      console.error('Error deleting request:', error)
      toast.error('Failed to delete request')
    }
  }

  const handleRunRequest = async (request) => {
    setIsRunning(true)
    setRunResponse(null)
    const startTime = Date.now()
    
    try {
      // Build headers
      const headers = {}
      if (request.headers) {
        request.headers.forEach(header => {
          if (header.key && header.value) {
            headers[header.key] = header.value
          }
        })
      }

      // Build URL with params
      let url = request.url
      
      // Add protocol if missing
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        if (url.startsWith('localhost') || url.startsWith('127.0.0.1')) {
          url = 'http://' + url
        } else {
          url = 'https://' + url
        }
      }
      
      if (request.params && request.params.length > 0) {
        const searchParams = new URLSearchParams()
        request.params.forEach(param => {
          if (param.key && param.value) {
            searchParams.append(param.key, param.value)
          }
        })
        const paramString = searchParams.toString()
        if (paramString) {
          url += (url.includes('?') ? '&' : '?') + paramString
        }
      }

      // Prepare request options
      const options = {
        method: request.method,
        headers: {
          'Content-Type': 'application/json',
          ...headers
        }
      }

      // Add body for non-GET requests
      if (request.method !== 'GET' && request.method !== 'HEAD' && request.body) {
        options.body = request.body
      }

      console.log('Running request:', { url, options })

      const fetchResponse = await fetch(url, options)
      const endTime = Date.now()
      const responseTime = endTime - startTime

      let responseBody
      const contentType = fetchResponse.headers.get('content-type')
      
      if (contentType && contentType.includes('application/json')) {
        responseBody = await fetchResponse.json()
      } else {
        responseBody = await fetchResponse.text()
      }

      const responseHeaders = {}
      fetchResponse.headers.forEach((value, key) => {
        responseHeaders[key] = value
      })

      setRunResponse({
        status: fetchResponse.status,
        statusText: fetchResponse.statusText,
        headers: responseHeaders,
        body: responseBody,
        time: responseTime,
        size: JSON.stringify(responseBody).length,
        success: fetchResponse.ok
      })
      
      setShowResponse(true)
      console.log('✅ Request executed successfully')

    } catch (error) {
      console.error('Request failed:', error)
      const errorTime = Date.now() - startTime
      
      setRunResponse({
        error: true,
        message: error.message,
        time: errorTime,
        success: false
      })
      setShowResponse(true)
    } finally {
      setIsRunning(false)
    }
  }

  const getStatusColor = (status) => {
    if (!status) return 'text-gray-500'
    if (status >= 200 && status < 300) return 'text-green-600 dark:text-green-400'
    if (status >= 300 && status < 400) return 'text-yellow-600 dark:text-yellow-400'
    if (status >= 400 && status < 500) return 'text-orange-600 dark:text-orange-400'
    if (status >= 500) return 'text-red-600 dark:text-red-400'
    return 'text-gray-500'
  }

  const formatTime = (ms) => {
    if (!ms) return 'N/A'
    return `${ms}ms`
  }

  if (!collection) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading collection...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <Helmet>
        <title>{collection.name} | EdgeMan</title>
        <meta name="description" content={`View requests in ${collection.name} collection`} />
      </Helmet>

      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/collections')}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {collection.name}
                </h1>
                {collection.description && (
                  <p className="text-gray-600 dark:text-gray-400 mt-1">
                    {collection.description}
                  </p>
                )}
              </div>
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {collection.collection_items?.length || 0} requests
            </div>
          </div>
        </div>

        <div className="flex-1 flex">
          {/* Sidebar - Request List */}
          <div className="w-1/3 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 overflow-y-auto">
            <div className="p-4">
              <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                Requests ({collection.collection_items?.length || 0})
              </h3>
              
              {!collection.collection_items || collection.collection_items.length === 0 ? (
                <div className="text-center py-8">
                  <Globe className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 dark:text-gray-400">No requests saved yet</p>
                  <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                    Save requests from the Request Builder
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {collection.collection_items.map((request) => (
                    <div
                      key={request.id}
                      onClick={() => setSelectedRequest(request)}
                      className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                        selectedRequest?.id === request.id
                          ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800'
                          : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-900 dark:text-white text-sm">
                          {request.name}
                        </span>
                        <div className="flex items-center space-x-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleRunRequest(request)
                            }}
                            className="p-1 hover:bg-white dark:hover:bg-gray-800 rounded transition-colors"
                            title="Run Request"
                          >
                            <Play className="w-3 h-3 text-green-600" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleDeleteRequest(request.id)
                            }}
                            className="p-1 hover:bg-white dark:hover:bg-gray-800 rounded transition-colors"
                            title="Delete Request"
                          >
                            <Trash2 className="w-3 h-3 text-red-600" />
                          </button>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded font-medium ${
                            request.method === 'GET' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                            request.method === 'POST' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                            request.method === 'PUT' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                            request.method === 'DELETE' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                            'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                          }`}>
                            {request.method}
                          </span>
                          {request.response_status && (
                            <span className={`font-medium ${getStatusColor(request.response_status)}`}>
                              {request.response_status}
                            </span>
                          )}
                        </div>
                        {request.response_time && (
                          <span className="text-gray-500 dark:text-gray-400">
                            {formatTime(request.response_time)}
                          </span>
                        )}
                      </div>
                      
                      <div className="mt-1 text-xs text-gray-600 dark:text-gray-400 truncate">
                        {request.url}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Main Content - Request Details */}
          <div className="flex-1 bg-gray-50 dark:bg-gray-900">
            {selectedRequest ? (
              <div className="h-full flex flex-col">
                {/* Request Header */}
                <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {selectedRequest.name}
                    </h2>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleRunRequest(selectedRequest)}
                        disabled={isRunning}
                        className="btn-primary px-4 py-2 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isRunning ? (
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Play className="w-4 h-4" />
                        )}
                        <span>{isRunning ? 'Running...' : 'Run'}</span>
                      </button>
                      {selectedRequest.response_status && (
                        <button
                          onClick={() => setShowResponse(!showResponse)}
                          className="btn-ghost px-4 py-2 flex items-center space-x-2"
                        >
                          {showResponse ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          <span>{showResponse ? 'Hide' : 'Show'} Response</span>
                        </button>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4 text-sm">
                    <span className={`px-3 py-1 rounded-full font-medium ${
                      selectedRequest.method === 'GET' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                      selectedRequest.method === 'POST' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                      selectedRequest.method === 'PUT' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                      selectedRequest.method === 'DELETE' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                      'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                    }`}>
                      {selectedRequest.method}
                    </span>
                    <span className="text-gray-600 dark:text-gray-400 font-mono">
                      {selectedRequest.url}
                    </span>
                    {selectedRequest.response_status && (
                      <span className={`font-medium ${getStatusColor(selectedRequest.response_status)}`}>
                        {selectedRequest.response_status}
                      </span>
                    )}
                    {selectedRequest.response_time && (
                      <span className="text-gray-500 dark:text-gray-400">
                        {formatTime(selectedRequest.response_time)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Request/Response Content */}
                <div className="flex-1 overflow-y-auto p-6">
                  <div className="space-y-6">
                    {/* Request Details */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Request</h3>
                      
                      {/* Headers */}
                      {selectedRequest.headers && selectedRequest.headers.length > 0 && (
                        <div className="mb-4">
                          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Headers</h4>
                          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                            {selectedRequest.headers.map((header, index) => (
                              <div key={index} className="flex items-center px-4 py-2 border-b border-gray-200 dark:border-gray-700 last:border-b-0">
                                <span className="font-mono text-sm text-gray-600 dark:text-gray-400 w-1/3">
                                  {header.key}:
                                </span>
                                <span className="font-mono text-sm text-gray-900 dark:text-white">
                                  {header.value}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Params */}
                      {selectedRequest.params && selectedRequest.params.length > 0 && (
                        <div className="mb-4">
                          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Parameters</h4>
                          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                            {selectedRequest.params.map((param, index) => (
                              <div key={index} className="flex items-center px-4 py-2 border-b border-gray-200 dark:border-gray-700 last:border-b-0">
                                <span className="font-mono text-sm text-gray-600 dark:text-gray-400 w-1/3">
                                  {param.key}:
                                </span>
                                <span className="font-mono text-sm text-gray-900 dark:text-white">
                                  {param.value}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Body */}
                      {selectedRequest.body && (
                        <div className="mb-4">
                          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Body</h4>
                          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                            <pre className="text-sm text-gray-900 dark:text-white font-mono whitespace-pre-wrap">
                              {selectedRequest.body}
                            </pre>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Response Details */}
                    {showResponse && (runResponse || selectedRequest.response_body) && (
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                            {runResponse ? 'Live Response' : 'Saved Response'}
                          </h3>
                          {runResponse && (
                            <div className="flex items-center space-x-4 text-sm">
                              <span className={`font-medium ${getStatusColor(runResponse.status)}`}>
                                {runResponse.error ? 'Error' : runResponse.status}
                              </span>
                              <span className="text-gray-500 dark:text-gray-400">
                                {runResponse.time}ms
                              </span>
                            </div>
                          )}
                        </div>
                        
                        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                          <pre className="text-sm text-gray-900 dark:text-white font-mono whitespace-pre-wrap">
                            {runResponse ? (
                              runResponse.error ? (
                                `Error: ${runResponse.message}`
                              ) : (
                                typeof runResponse.body === 'object' 
                                  ? JSON.stringify(runResponse.body, null, 2)
                                  : runResponse.body
                              )
                            ) : (
                              typeof selectedRequest.response_body === 'object' 
                                ? JSON.stringify(selectedRequest.response_body, null, 2)
                                : selectedRequest.response_body
                            )}
                          </pre>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center">
                <div className="text-center">
                  <Code className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    Select a Request
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Choose a request from the sidebar to view its details
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default CollectionDetailPage
