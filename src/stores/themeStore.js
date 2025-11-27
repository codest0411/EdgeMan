import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useThemeStore = create(
  persist(
    (set, get) => ({
      theme: 'dark',
      systemTheme: 'dark',
      
      // Initialize theme
      initializeTheme: () => {
        const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
        set({ systemTheme })
        
        // Listen for system theme changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
          const newSystemTheme = e.matches ? 'dark' : 'light'
          set({ systemTheme: newSystemTheme })
          
          // If user is using system theme, update current theme
          const { theme } = get()
          if (theme === 'system') {
            document.documentElement.className = newSystemTheme
          }
        })
        
        // Apply initial theme
        const { theme } = get()
        const effectiveTheme = theme === 'system' ? systemTheme : theme
        document.documentElement.className = effectiveTheme
      },
      
      // Set theme
      setTheme: (newTheme) => {
        set({ theme: newTheme })
        
        const { systemTheme } = get()
        const effectiveTheme = newTheme === 'system' ? systemTheme : newTheme
        document.documentElement.className = effectiveTheme
      },
      
      // Toggle theme
      toggleTheme: () => {
        const { theme } = get()
        const newTheme = theme === 'dark' ? 'light' : 'dark'
        get().setTheme(newTheme)
      },
      
      // Get effective theme
      getEffectiveTheme: () => {
        const { theme, systemTheme } = get()
        return theme === 'system' ? systemTheme : theme
      },
    }),
    {
      name: 'edgeman-theme',
      partialize: (state) => ({ theme: state.theme }),
    }
  )
)
