import { useState, useEffect } from 'react'
import { 
  Mail, 
  MessageCircle, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  X,
  Send,
  Filter,
  Search,
  Eye,
  Trash2,
  User,
  RefreshCw
} from 'lucide-react'
import { Helmet } from 'react-helmet-async'
import { supabase } from '../../lib/supabase'
import { useAuthStore } from '../../stores/authStore'
import toast from 'react-hot-toast'

const AdminMessagesPage = () => {
  const [messages, setMessages] = useState([])
  const [selectedMessage, setSelectedMessage] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [showResponseModal, setShowResponseModal] = useState(false)
  const [responseText, setResponseText] = useState('')
  const [isSubmittingResponse, setIsSubmittingResponse] = useState(false)
  const { user } = useAuthStore()

  // Load messages from Supabase database
  const loadMessages = async () => {
    try {
      console.log('🔍 Checking Supabase availability:', !!supabase)
      
      if (!supabase) {
        throw new Error('Supabase is not configured. Please check your environment variables.')
      }
      
      console.log('📡 Loading contact messages from database...')
      const { data, error } = await supabase
        .from('contact_messages')
        .select(`
          *,
          message_responses (
            *,
            admin:profiles!message_responses_admin_id_fkey(
              full_name,
              email
            )
          )
        `)
        .order('created_at', { ascending: false })
        .limit(100)
      
      if (error) {
        console.error('❌ Supabase error:', error)
        throw error
      }
      
      const messages = data || []
      console.log('✅ Messages loaded from database:', messages.length)
      
      setMessages(messages)
      
      if (messages.length === 0) {
        console.log('ℹ️ No messages found in database')
      }
      
    } catch (error) {
      console.error('❌ Error loading messages:', error)
      
      // Provide specific error messages
      if (error.message?.includes('relation "contact_messages" does not exist')) {
        toast.error('Contact messages table not found. Please run the contact_messages_setup.sql script.')
      } else if (error.message?.includes('Supabase is not configured')) {
        toast.error('Please configure Supabase environment variables.')
      } else {
        toast.error('Failed to load messages from database.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  // Update message status
  const updateMessageStatus = async (messageId, status) => {
    try {
      if (!supabase) {
        throw new Error('Supabase is not configured')
      }
      
      console.log(`📝 Updating message ${messageId} status to: ${status}`)
      
      const { error } = await supabase
        .from('contact_messages')
        .update({ 
          status,
          updated_at: new Date().toISOString()
        })
        .eq('id', messageId)
      
      if (error) {
        console.error('❌ Error updating message status:', error)
        throw error
      }
      
      // Update state
      setMessages(prev => prev.map(msg => 
        msg.id === messageId ? { ...msg, status } : msg
      ))
      
      if (selectedMessage?.id === messageId) {
        setSelectedMessage(prev => ({ ...prev, status }))
      }
      
      console.log('✅ Message status updated successfully')
      toast.success(`Message marked as ${status}`)
      
    } catch (error) {
      console.error('❌ Error updating message status:', error)
      toast.error('Failed to update message status')
    }
  }

  // Send response
  const sendResponse = async () => {
    if (!responseText.trim() || !selectedMessage || !user) return
    
    setIsSubmittingResponse(true)
    try {
      // For now, just update the message status and show success
      // In a full implementation, you would save the response to a message_responses table
      
      // Update message status to in_progress if it's new
      if (selectedMessage.status === 'new') {
        await updateMessageStatus(selectedMessage.id, 'in_progress')
      }
      
      setResponseText('')
      setShowResponseModal(false)
      toast.success('Response noted successfully')
      
      // Reload messages to get updated data
      loadMessages()
    } catch (error) {
      console.error('Error sending response:', error)
      toast.error('Failed to send response')
    } finally {
      setIsSubmittingResponse(false)
    }
  }

  // Delete message
  const deleteMessage = async (messageId) => {
    if (!confirm('Are you sure you want to delete this message?')) return
    
    try {
      if (!supabase) {
        throw new Error('Supabase is not configured')
      }
      
      console.log(`🗑️ Deleting message: ${messageId}`)
      
      const { error } = await supabase
        .from('contact_messages')
        .delete()
        .eq('id', messageId)
      
      if (error) {
        console.error('❌ Error deleting message:', error)
        throw error
      }
      
      // Update state
      setMessages(prev => prev.filter(msg => msg.id !== messageId))
      if (selectedMessage?.id === messageId) {
        setSelectedMessage(null)
      }
      
      console.log('✅ Message deleted successfully')
      toast.success('Message deleted successfully')
      
    } catch (error) {
      console.error('❌ Error deleting message:', error)
      toast.error('Failed to delete message')
    }
  }

  // Filter messages
  const filteredMessages = messages.filter(message => {
    const matchesFilter = filter === 'all' || message.status === filter
    const matchesSearch = 
      message.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      message.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      message.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      message.message.toLowerCase().includes(searchTerm.toLowerCase())
    
    return matchesFilter && matchesSearch
  })

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'new': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400'
      case 'in_progress': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
      case 'solved': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
      case 'closed': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
    }
  }

  // Get priority color
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
      case 'high': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400'
      case 'medium': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400'
      case 'low': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
    }
  }

  useEffect(() => {
    loadMessages()
    
    // Subscribe to real-time updates (optional - can be removed if subscriptions not available)
    // const subscription = subscriptions.contactMessages((payload) => {
    //   if (payload.eventType === 'INSERT') {
    //     setMessages(prev => [payload.new, ...prev])
    //     toast.success('New message received!')
    //   } else if (payload.eventType === 'UPDATE') {
    //     setMessages(prev => prev.map(msg => 
    //       msg.id === payload.new.id ? payload.new : msg
    //     ))
    //   } else if (payload.eventType === 'DELETE') {
    //     setMessages(prev => prev.filter(msg => msg.id !== payload.old.id))
    //   }
    // })

    // return () => {
    //   if (subscription) subscription.unsubscribe()
    // }
  }, [])

  return (
    <>
      <Helmet>
        <title>Messages | Admin - EdgeMan</title>
      </Helmet>

      <div className="p-3 sm:p-4 lg:p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4 sm:mb-6">
          <div className="flex-1 min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
              Contact Messages
            </h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1">
              Manage customer inquiries and support requests
            </p>
          </div>
          
          {/* Controls - Mobile First */}
          <div className="flex flex-col xs:flex-row gap-2 xs:gap-3">
            {/* Refresh Button */}
            <button
              onClick={() => {
                setIsLoading(true)
                loadMessages()
              }}
              disabled={isLoading}
              className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center justify-center space-x-2 text-sm"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Search and Filter Row */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4 sm:mb-6">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search messages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-red-500 focus:border-red-500"
            />
          </div>
          
          {/* Filter */}
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-red-500 focus:border-red-500 min-w-[140px]"
          >
            <option value="all">All Messages</option>
            <option value="new">New</option>
            <option value="in_progress">In Progress</option>
            <option value="solved">Solved</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        {/* Responsive Layout */}
        <div className="flex flex-col lg:grid lg:grid-cols-3 gap-4 lg:gap-6">
          {/* Messages List */}
          <div className="lg:col-span-1 order-1">
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 h-[300px] sm:h-[400px] lg:h-[calc(100vh-280px)] overflow-y-auto">
              {isLoading ? (
                <div className="p-4 sm:p-6 text-center">
                  <div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-red-600 mx-auto"></div>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Loading messages...</p>
                </div>
              ) : filteredMessages.length === 0 ? (
                <div className="p-4 sm:p-6 text-center">
                  <Mail className="w-8 h-8 sm:w-12 sm:h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-sm text-gray-600 dark:text-gray-400">No messages found</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredMessages.map((message) => (
                    <div
                      key={message.id}
                      onClick={() => setSelectedMessage(message)}
                      className={`p-3 sm:p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${
                        selectedMessage?.id === message.id ? 'bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1 min-w-0 pr-2">
                          <h3 className="text-sm sm:text-base font-medium text-gray-900 dark:text-white truncate">
                            {message.name}
                          </h3>
                          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 truncate">
                            {message.email}
                          </p>
                        </div>
                        <div className="flex flex-col items-end space-y-1 flex-shrink-0">
                          <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(message.status)}`}>
                            {message.status}
                          </span>
                          <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(message.priority)}`}>
                            {message.priority}
                          </span>
                        </div>
                      </div>
                      
                      <p className="text-sm font-medium text-gray-900 dark:text-white mb-1 truncate">
                        {message.subject}
                      </p>
                      
                      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-2">
                        {message.message}
                      </p>
                      
                      <p className="text-xs text-gray-500 dark:text-gray-500">
                        {new Date(message.created_at).toLocaleDateString()} at{' '}
                        {new Date(message.created_at).toLocaleTimeString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Message Detail - Responsive */}
          <div className="lg:col-span-2 order-2 lg:order-2">
            {selectedMessage ? (
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                {/* Header - Mobile Responsive */}
                <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-3 mb-3">
                        <User className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400 flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white truncate">
                            {selectedMessage.name}
                          </h2>
                          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 truncate">
                            {selectedMessage.email}
                          </p>
                        </div>
                      </div>
                      
                      {selectedMessage.company && (
                        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-2 truncate">
                          Company: {selectedMessage.company}
                        </p>
                      )}
                      
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(selectedMessage.status)}`}>
                          {selectedMessage.status}
                        </span>
                        <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(selectedMessage.priority)}`}>
                          {selectedMessage.priority}
                        </span>
                      </div>
                      
                      <p className="text-xs text-gray-500 dark:text-gray-500">
                        Received on {new Date(selectedMessage.created_at).toLocaleDateString()} at{' '}
                        {new Date(selectedMessage.created_at).toLocaleTimeString()}
                      </p>
                    </div>
                    
                    {/* Action Buttons - Mobile Responsive */}
                    <div className="flex flex-col xs:flex-row items-stretch xs:items-center gap-2">
                      <button
                        onClick={() => setShowResponseModal(true)}
                        className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center space-x-2 text-sm"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Reply</span>
                      </button>
                      
                      <button
                        onClick={() => deleteMessage(selectedMessage.id)}
                        className="px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Message Content - Responsive */}
                <div className="p-4 sm:p-6">
                  <h3 className="text-base sm:text-lg font-medium text-gray-900 dark:text-white mb-4">
                    Subject: {selectedMessage.subject}
                  </h3>
                  
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
                    <p className="text-sm sm:text-base text-gray-900 dark:text-white whitespace-pre-wrap break-words">
                      {selectedMessage.message}
                    </p>
                  </div>

                  {/* Status Actions - Mobile Responsive */}
                  <div className="mb-4 sm:mb-6">
                    <span className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                      Update Status:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => updateMessageStatus(selectedMessage.id, 'new')}
                        className={`px-3 py-2 text-xs sm:text-sm rounded-lg transition-colors ${
                          selectedMessage.status === 'new' 
                            ? 'bg-blue-600 text-white' 
                            : 'bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-900/20 dark:text-blue-400'
                        }`}
                      >
                        New
                      </button>
                      <button
                        onClick={() => updateMessageStatus(selectedMessage.id, 'in_progress')}
                        className={`px-3 py-2 text-xs sm:text-sm rounded-lg transition-colors ${
                          selectedMessage.status === 'in_progress' 
                            ? 'bg-yellow-600 text-white' 
                            : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400'
                        }`}
                      >
                        In Progress
                      </button>
                      <button
                        onClick={() => updateMessageStatus(selectedMessage.id, 'solved')}
                        className={`px-3 py-2 text-xs sm:text-sm rounded-lg transition-colors ${
                          selectedMessage.status === 'solved' 
                            ? 'bg-green-600 text-white' 
                            : 'bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900/20 dark:text-green-400'
                        }`}
                      >
                        Solved
                      </button>
                      <button
                        onClick={() => updateMessageStatus(selectedMessage.id, 'closed')}
                        className={`px-3 py-2 text-xs sm:text-sm rounded-lg transition-colors ${
                          selectedMessage.status === 'closed' 
                            ? 'bg-gray-600 text-white' 
                            : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-900/20 dark:text-gray-400'
                        }`}
                      >
                        Closed
                      </button>
                    </div>
                  </div>

                  {/* Responses - Responsive */}
                  {selectedMessage.message_responses && selectedMessage.message_responses.length > 0 && (
                    <div>
                      <h4 className="text-sm sm:text-base font-medium text-gray-900 dark:text-white mb-4">
                        Responses ({selectedMessage.message_responses.length})
                      </h4>
                      
                      <div className="space-y-3 sm:space-y-4">
                        {selectedMessage.message_responses.map((response) => (
                          <div key={response.id} className="bg-red-50 dark:bg-red-900/20 rounded-lg p-3 sm:p-4">
                            <div className="flex flex-col xs:flex-row xs:items-center xs:justify-between mb-2 gap-1">
                              <span className="text-xs sm:text-sm font-medium text-red-900 dark:text-red-100">
                                {response.admin?.full_name || response.admin?.email || 'Admin'}
                              </span>
                              <span className="text-xs text-red-600 dark:text-red-400">
                                {new Date(response.created_at).toLocaleDateString()} at{' '}
                                {new Date(response.created_at).toLocaleTimeString()}
                              </span>
                            </div>
                            <p className="text-xs sm:text-sm text-red-800 dark:text-red-200 whitespace-pre-wrap break-words">
                              {response.response}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 flex items-center justify-center h-[300px] sm:h-[400px] lg:h-96">
                <div className="text-center p-4">
                  <Mail className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
                    Select a message to view details
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Response Modal - Fully Responsive */}
        {showResponseModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-3 sm:p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] sm:max-h-[80vh] overflow-y-auto">
              <div className="p-4 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white truncate pr-4">
                    Reply to {selectedMessage?.name}
                  </h3>
                  <button
                    onClick={() => setShowResponseModal(false)}
                    className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 p-1 flex-shrink-0"
                  >
                    <X className="w-5 h-5 sm:w-6 sm:h-6" />
                  </button>
                </div>
                
                <div className="mb-4">
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-2">
                    Original Message:
                  </p>
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 max-h-32 overflow-y-auto">
                    <p className="text-xs sm:text-sm text-gray-900 dark:text-white break-words">
                      {selectedMessage?.message}
                    </p>
                  </div>
                </div>
                
                <div className="mb-4 sm:mb-6">
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Your Response
                  </label>
                  <textarea
                    value={responseText}
                    onChange={(e) => setResponseText(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-red-500 focus:border-red-500 resize-none"
                    placeholder="Type your response here..."
                  />
                </div>
                
                <div className="flex flex-col xs:flex-row items-stretch xs:items-center justify-end gap-2 xs:gap-3">
                  <button
                    onClick={() => setShowResponseModal(false)}
                    className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={sendResponse}
                    disabled={!responseText.trim() || isSubmittingResponse}
                    className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
                  >
                    {isSubmittingResponse ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Send Response</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

export default AdminMessagesPage
