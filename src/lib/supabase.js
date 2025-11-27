import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Create supabase client only if credentials are available
let supabase = null

if (supabaseUrl && supabaseAnonKey) {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    })
    console.log('✅ Supabase client initialized')
    console.log('🔗 Supabase URL:', supabaseUrl)
    console.log('🔑 Anon Key:', supabaseAnonKey ? `${supabaseAnonKey.substring(0, 20)}...` : 'Not provided')
    
    // Test connection
    supabase.from('profiles').select('count', { count: 'exact', head: true })
      .then(({ error, count }) => {
        if (error) {
          console.warn('⚠️ Supabase connection test failed:', error.message)
          if (error.message.includes('relation "profiles" does not exist')) {
            console.log('💡 Run the quick_setup.sql script to create required tables')
          }
        } else {
          console.log('✅ Supabase connection test successful, profiles table exists')
        }
      })
      .catch(err => {
        console.warn('⚠️ Supabase connection test error:', err)
      })
      
  } catch (error) {
    console.error('❌ Failed to initialize Supabase client:', error)
    supabase = null
  }
} else {
  console.warn('⚠️ Supabase not configured - using localStorage mode')
  console.log('📝 Missing environment variables:')
  console.log('   VITE_SUPABASE_URL:', supabaseUrl ? '✅ Set' : '❌ Missing')
  console.log('   VITE_SUPABASE_ANON_KEY:', supabaseAnonKey ? '✅ Set' : '❌ Missing')
  console.log('💡 Create frontend/.env file with these variables to enable Supabase')
}

export { supabase }

// Database helpers
export const db = {
  // Profiles
  profiles: {
    get: (id) => supabase.from('profiles').select('*').eq('id', id).single(),
    update: (id, updates) => supabase.from('profiles').update(updates).eq('id', id),
    create: (profile) => supabase.from('profiles').insert(profile),
  },
  
  // Request History
  history: {
    list: (userId, limit = 100) => 
      supabase
        .from('request_history')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit),
    
    create: (historyItem) => 
      supabase.from('request_history').insert(historyItem).select().single(),
    
    delete: (id) => supabase.from('request_history').delete().eq('id', id),
    
    deleteAll: (userId) => 
      supabase.from('request_history').delete().eq('user_id', userId),
  },
  
  // Collections
  collections: {
    list: (userId) => 
      supabase
        .from('collections')
        .select(`
          *,
          collection_items (*)
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false }),
    
    get: (id) => 
      supabase
        .from('collections')
        .select(`
          *,
          collection_items (*)
        `)
        .eq('id', id)
        .single(),
    
    create: (collection) => 
      supabase.from('collections').insert(collection).select().single(),
    
    update: (id, updates) => 
      supabase.from('collections').update(updates).eq('id', id),
    
    delete: (id) => supabase.from('collections').delete().eq('id', id),
  },
  
  // Collection Items
  collectionItems: {
    create: (item) => 
      supabase.from('collection_items').insert(item).select().single(),
    
    update: (id, updates) => 
      supabase.from('collection_items').update(updates).eq('id', id),
    
    delete: (id) => supabase.from('collection_items').delete().eq('id', id),
    
    reorder: (items) => {
      const updates = items.map((item, index) => ({
        id: item.id,
        order_index: index,
      }))
      
      return Promise.all(
        updates.map(update => 
          supabase
            .from('collection_items')
            .update({ order_index: update.order_index })
            .eq('id', update.id)
        )
      )
    },
  },
  
  // Environments
  environments: {
    list: (userId) => 
      supabase
        .from('environments')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false }),
    
    create: (environment) => 
      supabase.from('environments').insert(environment).select().single(),
    
    update: (id, updates) => 
      supabase.from('environments').update(updates).eq('id', id),
    
    delete: (id) => supabase.from('environments').delete().eq('id', id),
  },
  
  // Monitoring
  monitoring: {
    list: (userId) => 
      supabase
        .from('api_monitors')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false }),
    
    create: (monitor) => 
      supabase.from('api_monitors').insert(monitor).select().single(),
    
    update: (id, updates) => 
      supabase.from('api_monitors').update(updates).eq('id', id),
    
    delete: (id) => supabase.from('api_monitors').delete().eq('id', id),
    
    getLogs: (monitorId, limit = 100) => 
      supabase
        .from('monitor_logs')
        .select('*')
        .eq('monitor_id', monitorId)
        .order('created_at', { ascending: false })
        .limit(limit),
  },
  
  // Teams
  teams: {
    list: (userId) => 
      supabase
        .from('team_members')
        .select(`
          *,
          teams (*)
        `)
        .eq('user_id', userId),
    
    create: (team) => 
      supabase.from('teams').insert(team).select().single(),
    
    addMember: (teamId, userId, role = 'member') => 
      supabase.from('team_members').insert({
        team_id: teamId,
        user_id: userId,
        role,
      }),
    
    removeMember: (teamId, userId) => 
      supabase
        .from('team_members')
        .delete()
        .eq('team_id', teamId)
        .eq('user_id', userId),
  },
  
  // Contact Messages
  contactMessages: {
    list: (limit = 100, offset = 0) => 
      supabase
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
        .range(offset, offset + limit - 1),
    
    get: (id) => 
      supabase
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
        .eq('id', id)
        .single(),
    
    create: (message) => 
      supabase.from('contact_messages').insert(message).select().single(),
    
    update: (id, updates) => 
      supabase.from('contact_messages').update(updates).eq('id', id),
    
    delete: (id) => supabase.from('contact_messages').delete().eq('id', id),
    
    addResponse: (messageId, adminId, response) => 
      supabase.from('message_responses').insert({
        message_id: messageId,
        admin_id: adminId,
        response
      }).select().single(),
  },
  
  // System (Admin)
  system: {
    getStats: () => 
      supabase.rpc('get_system_stats'),
    
    getUsers: (limit = 50, offset = 0) => 
      supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1),
    
    updateUser: (id, updates) => 
      supabase.from('profiles').update(updates).eq('id', id),
    
    deleteUser: (id) => 
      supabase.from('profiles').delete().eq('id', id),
  },
}

// Real-time subscriptions
export const subscriptions = {
  // Subscribe to user's collections
  collections: (userId, callback) => 
    supabase
      .channel('collections')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'collections',
          filter: `user_id=eq.${userId}`,
        },
        callback
      )
      .subscribe(),
  
  // Subscribe to user's environments
  environments: (userId, callback) => 
    supabase
      .channel('environments')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'environments',
          filter: `user_id=eq.${userId}`,
        },
        callback
      )
      .subscribe(),
  
  // Subscribe to monitor logs
  monitorLogs: (monitorId, callback) => 
    supabase
      .channel('monitor_logs')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'monitor_logs',
          filter: `monitor_id=eq.${monitorId}`,
        },
        callback
      )
      .subscribe(),
  
  // Subscribe to contact messages (for admin)
  contactMessages: (callback) => 
    supabase
      .channel('contact_messages')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'contact_messages',
        },
        callback
      )
      .subscribe(),
  
  // Subscribe to message responses
  messageResponses: (messageId, callback) => 
    supabase
      .channel('message_responses')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'message_responses',
          filter: `message_id=eq.${messageId}`,
        },
        callback
      )
      .subscribe(),
}
