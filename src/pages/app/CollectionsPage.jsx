import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, FolderOpen, Search, MoreVertical, Edit, Trash2, Share2, Eye } from 'lucide-react'
import { Helmet } from 'react-helmet-async'
import ScrollFloat from '../../components/animations/ScrollFloat'
import { useAuthStore } from '../../stores/authStore'
import { supabase } from '../../lib/supabase'
import toast from 'react-hot-toast'

const CollectionsPage = () => {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [collections, setCollections] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newCollection, setNewCollection] = useState({ name: '', description: '' })

  // Load collections from API
  useEffect(() => {
    fetchCollections()
  }, [])

  const fetchCollections = async () => {
    setIsLoading(true)
    try {
      // Try Supabase first, fallback to localStorage
      if (user?.id && supabase) {
        try {
          const { data, error } = await supabase
            .from('collections')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
          
          if (!error && data) {
            setCollections(data)
            console.log('✅ Collections loaded from Supabase:', data.length)
            setIsLoading(false)
            return
          }
        } catch (err) {
          console.log('Supabase not available, using localStorage')
        }
      }
      
      // Fallback to localStorage
      const stored = localStorage.getItem('edgeman_collections')
      const collections = stored ? JSON.parse(stored) : []
      setCollections(collections)
      console.log('✅ Collections loaded from localStorage:', collections.length)
    } catch (error) {
      console.error('Error loading collections:', error)
      setCollections([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateCollection = async () => {
    if (!newCollection.name.trim()) {
      toast.error('Please enter a collection name')
      return
    }
    
    try {
      const newColl = {
        id: Date.now().toString(),
        user_id: user?.id || 'local',
        name: newCollection.name.trim(),
        description: newCollection.description.trim() || '',
        color: `bg-${['blue', 'green', 'purple', 'red', 'yellow', 'indigo'][Math.floor(Math.random() * 6)]}-500`,
        created_at: new Date().toISOString()
      }
      
      // Try Supabase first
      if (user?.id && supabase) {
        try {
          const { data, error } = await supabase
            .from('collections')
            .insert(newColl)
            .select()
            .single()
          
          if (!error && data) {
            setCollections(prev => [data, ...prev])
            toast.success('Collection created in Supabase')
            setNewCollection({ name: '', description: '' })
            setShowCreateModal(false)
            return
          }
        } catch (err) {
          console.log('Supabase not available, saving to localStorage')
        }
      }
      
      // Fallback to localStorage
      const stored = localStorage.getItem('edgeman_collections')
      const collections = stored ? JSON.parse(stored) : []
      collections.unshift(newColl)
      localStorage.setItem('edgeman_collections', JSON.stringify(collections))
      
      setCollections(collections)
      toast.success('Collection created successfully')
      setNewCollection({ name: '', description: '' })
      setShowCreateModal(false)
    } catch (error) {
      console.error('Error creating collection:', error)
      toast.error('Failed to create collection')
    }
  }

  const handleDeleteCollection = async (id) => {
    if (!window.confirm('Are you sure you want to delete this collection?')) return
    
    try {
      // Try Supabase first
      if (user?.id && supabase) {
        try {
          const { error } = await supabase
            .from('collections')
            .delete()
            .eq('id', id)
          
          if (!error) {
            setCollections(prev => prev.filter(c => c.id !== id))
            toast.success('Collection deleted')
            return
          }
        } catch (err) {
          console.log('Using localStorage')
        }
      }
      
      // Fallback to localStorage
      const updated = collections.filter(c => c.id !== id)
      localStorage.setItem('edgeman_collections', JSON.stringify(updated))
      setCollections(updated)
      toast.success('Collection deleted')
    } catch (error) {
      console.error('Error deleting collection:', error)
      toast.error('Failed to delete collection')
    }
  }

  const handleEditCollection = async (id) => {
    const collection = collections.find(c => c.id === id)
    if (collection) {
      const newName = prompt('Enter new collection name:', collection.name)
      const newDescription = prompt('Enter new description:', collection.description)
      
      if (newName !== null && newName.trim()) {
        try {
          // Try Supabase first
          if (user?.id && supabase) {
            const { data, error } = await supabase
              .from('collections')
              .update({
                name: newName.trim(),
                description: newDescription?.trim() || collection.description
              })
              .eq('id', id)
              .select()
              .single()
            
            if (!error && data) {
              setCollections(prev => prev.map(c => c.id === id ? data : c))
              toast.success('Collection updated successfully')
              return
            }
          }
          
          // Fallback to localStorage
          const updated = collections.map(c => 
            c.id === id ? {
              ...c,
              name: newName.trim(),
              description: newDescription?.trim() || c.description
            } : c
          )
          localStorage.setItem('edgeman_collections', JSON.stringify(updated))
          setCollections(updated)
          toast.success('Collection updated successfully')
        } catch (error) {
          console.error('Error updating collection:', error)
          toast.error('Failed to update collection')
        }
      }
    }
  }

  const filteredCollections = collections.filter(collection =>
    collection.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    collection.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <>
      <Helmet>
        <title>Collections | EdgeMan</title>
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Collections</h1>
            <p className="text-gray-600 dark:text-gray-400">Organize your API requests into collections</p>
          </div>
          <button 
            onClick={() => setShowCreateModal(true)}
            className="btn-primary mt-4 sm:mt-0"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Collection
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search collections..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </div>

        {/* Collections Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCollections.map((collection, index) => (
            <ScrollFloat key={collection.id} animationDuration={1} delay={index * 0.1}>
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 hover:shadow-lg transition-shadow duration-200">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 ${collection.color} rounded-lg flex items-center justify-center`}>
                      <FolderOpen className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white text-sm">{collection.name}</h3>
                      <p className="text-xs text-gray-600 dark:text-gray-400">{collection.collection_items?.length || 0} requests</p>
                    </div>
                  </div>
                </div>
                
                <p className="text-gray-600 dark:text-gray-400 text-xs mb-3 line-clamp-2">{collection.description || 'No description'}</p>
                
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {new Date(collection.created_at).toLocaleDateString()}
                  </span>
                  <div className="flex space-x-1">
                    <button 
                      onClick={() => navigate(`/collections/${collection.id}`)}
                      className="text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 p-1"
                      title="View collection"
                    >
                      <Eye className="w-3 h-3" />
                    </button>
                    <button 
                      onClick={() => handleEditCollection(collection.id)}
                      className="text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 p-1"
                      title="Edit collection"
                    >
                      <Edit className="w-3 h-3" />
                    </button>
                    <button 
                      onClick={() => handleDeleteCollection(collection.id)}
                      className="text-gray-400 hover:text-red-600 dark:hover:text-red-400 p-1"
                      title="Delete collection"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            </ScrollFloat>
          ))}
        </div>

        {filteredCollections.length === 0 && !isLoading && (
          <div className="text-center py-12">
            <FolderOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No collections found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {searchTerm ? 'Try adjusting your search terms' : 'Create your first collection to get started'}
            </p>
            <button 
              onClick={() => setShowCreateModal(true)}
              className="btn-primary"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Collection
            </button>
          </div>
        )}

        {/* Create Collection Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Create New Collection</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Collection Name *
                  </label>
                  <input
                    type="text"
                    value={newCollection.name}
                    onChange={(e) => setNewCollection(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Enter collection name"
                    autoFocus
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Description
                  </label>
                  <textarea
                    value={newCollection.description}
                    onChange={(e) => setNewCollection(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Enter collection description"
                    rows="3"
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => {
                    setShowCreateModal(false)
                    setNewCollection({ name: '', description: '' })
                  }}
                  className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateCollection}
                  disabled={!newCollection.name.trim()}
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Create Collection
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

export default CollectionsPage
