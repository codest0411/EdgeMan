import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import toast from 'react-hot-toast'

export const useAuthStore = create((set, get) => ({
  user: null,
  session: null,
  isLoading: true,
  isAuthenticated: false,

  // Initialize auth state
  initialize: async () => {
    try {
      // If no supabase, use localStorage mode
      if (!supabase) {
        console.log('📝 Running in localStorage mode (no Supabase)')
        const localUser = localStorage.getItem('edgeman_user')
        if (localUser) {
          const user = JSON.parse(localUser)
          set({ user, isAuthenticated: true, isLoading: false })
        } else {
          set({ isLoading: false })
        }
        return
      }

      const { data: { session }, error } = await supabase.auth.getSession()
      
      if (error) {
        console.error('Error getting session:', error)
        set({ isLoading: false })
        return
      }

      if (session) {
        // Get or create user profile from Supabase
        let profile = null
        
        try {
          const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single()

          if (!error) {
            profile = data
          }
        } catch (err) {
          console.log('Profile fetch error, will use basic user data')
        }

        // If no profile, use basic user data from session
        if (!profile) {
          profile = {
            id: session.user.id,
            email: session.user.email,
            full_name: session.user.user_metadata?.full_name || session.user.user_metadata?.name || session.user.email?.split('@')[0],
            avatar_url: session.user.user_metadata?.avatar_url || session.user.user_metadata?.picture || '',
            role: 'user',
            is_admin: false
          }
        }

        set({
          user: {
            id: session.user.id,
            email: session.user.email,
            ...profile
          },
          session,
          isAuthenticated: true,
          isLoading: false,
        })
      } else {
        set({ isLoading: false })
      }

      // Listen for auth changes
      supabase.auth.onAuthStateChange(async (event, session) => {
        console.log('Auth state change:', event, session?.user?.email)
        
        if (event === 'SIGNED_IN' && session) {
          // Get or create user profile from Supabase
          let profile = null
          
          try {
            const { data, error } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single()

            if (!error) {
              profile = data
            }
          } catch (err) {
            console.log('Profile fetch error after sign in, using basic data')
          }

          // If no profile, use basic user data from session
          if (!profile) {
            profile = {
              id: session.user.id,
              email: session.user.email,
              full_name: session.user.user_metadata?.full_name || session.user.user_metadata?.name || session.user.email?.split('@')[0],
              avatar_url: session.user.user_metadata?.avatar_url || session.user.user_metadata?.picture || '',
              role: 'user',
              is_admin: false
            }
          }

          set({
            user: {
              id: session.user.id,
              email: session.user.email,
              ...profile
            },
            session,
            isAuthenticated: true,
          })
          
          // Redirect to dashboard after OAuth sign in
          // Check if we're not already on dashboard or another app page
          const currentPath = window.location.pathname
          const isAuthPage = currentPath === '/' || currentPath === '/login' || currentPath === '/signup' || currentPath === '/forgot-password'
          const isAppPage = currentPath.startsWith('/dashboard') || currentPath.startsWith('/request') || currentPath.startsWith('/collections') || currentPath.startsWith('/environments')
          
          if (isAuthPage || !isAppPage) {
            console.log('Redirecting to dashboard after OAuth login')
            setTimeout(() => {
              window.location.href = '/dashboard'
            }, 100)
          }
        } else if (event === 'SIGNED_OUT') {
          set({ user: null, session: null, isAuthenticated: false, isLoading: false })
        }
      })
    } catch (error) {
      console.error('Error initializing auth:', error)
      set({ isLoading: false })
    }
  },

  // Sign up
  signUp: async (email, password, userData = {}) => {
    try {
      // If no Supabase, use simple localStorage auth
      if (!supabase) {
        const user = {
          id: Date.now().toString(),
          email,
          full_name: userData.full_name || email.split('@')[0],
          created_at: new Date().toISOString()
        }
        localStorage.setItem('edgeman_user', JSON.stringify(user))
        set({ user, isAuthenticated: true })
        toast.success('Account created successfully!')
        return { data: { user }, error: null }
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: userData,
        },
      })

      if (error) throw error

      if (data.user && !data.session) {
        toast.success('Please check your email to verify your account')
      }

      return { data, error: null }
    } catch (error) {
      toast.error(error.message)
      return { data: null, error }
    }
  },

  // Sign in
  signIn: async (email, password) => {
    try {
      // If no Supabase, use localStorage
      if (!supabase) {
        const user = {
          id: Date.now().toString(),
          email,
          full_name: email.split('@')[0],
        }
        localStorage.setItem('edgeman_user', JSON.stringify(user))
        set({ user, isAuthenticated: true })
        toast.success('Welcome!')
        return { data: { user }, error: null }
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      toast.success('Welcome back!')
      return { data, error: null }
    } catch (error) {
      toast.error(error.message)
      return { data: null, error }
    }
  },

  // Sign in with Google
  signInWithGoogle: async () => {
    try {
      // If no Supabase, show message
      if (!supabase) {
        toast.error('Google OAuth requires Supabase to be configured')
        return { data: null, error: new Error('Supabase not configured') }
      }

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
        },
      })

      if (error) throw error

      return { data, error: null }
    } catch (error) {
      toast.error(error.message || 'Failed to sign in with Google')
      return { data: null, error }
    }
  },

  // Sign out
  signOut: async () => {
    try {
      // If no Supabase, clear localStorage
      if (!supabase) {
        localStorage.removeItem('edgeman_user')
        set({
          user: null,
          session: null,
          isAuthenticated: false,
        })
        toast.success('Signed out successfully')
        return
      }

      const { error } = await supabase.auth.signOut()
      if (error) throw error

      set({
        user: null,
        session: null,
        isAuthenticated: false,
      })

      toast.success('Signed out successfully')
    } catch (error) {
      toast.error(error.message)
    }
  },

  // Reset password
  resetPassword: async (email) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })

      if (error) throw error

      toast.success('Password reset email sent')
      return { error: null }
    } catch (error) {
      toast.error(error.message)
      return { error }
    }
  },

  // Update password
  updatePassword: async (password) => {
    try {
      const { error } = await supabase.auth.updateUser({
        password,
      })

      if (error) throw error

      toast.success('Password updated successfully')
      return { error: null }
    } catch (error) {
      toast.error(error.message)
      return { error }
    }
  },

  // Update profile
  updateProfile: async (updates) => {
    try {
      const { user } = get()
      if (!user) throw new Error('No user found')

      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id)

      if (error) throw error

      set((state) => ({
        user: { ...state.user, ...updates },
      }))

      toast.success('Profile updated successfully')
      return { error: null }
    } catch (error) {
      toast.error(error.message)
      return { error }
    }
  },

  // Enable 2FA
  enable2FA: async () => {
    try {
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
      })

      if (error) throw error

      return { data, error: null }
    } catch (error) {
      toast.error(error.message)
      return { data: null, error }
    }
  },

  // Verify 2FA
  verify2FA: async (factorId, challengeId, code) => {
    try {
      const { data, error } = await supabase.auth.mfa.verify({
        factorId,
        challengeId,
        code,
      })

      if (error) throw error

      toast.success('2FA enabled successfully')
      return { data, error: null }
    } catch (error) {
      toast.error(error.message)
      return { data: null, error }
    }
  },

  // Disable 2FA
  disable2FA: async (factorId) => {
    try {
      const { error } = await supabase.auth.mfa.unenroll({
        factorId,
      })

      if (error) throw error

      toast.success('2FA disabled successfully')
      return { error: null }
    } catch (error) {
      toast.error(error.message)
      return { error }
    }
  },
}))
