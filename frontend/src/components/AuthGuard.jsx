import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

export default function AuthGuard({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, token, initialize, isLoading, isInitialized } = useAuthStore()
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    let mounted = true

    const verifyAuth = async () => {
      await initialize()
      
      if (!mounted) return
      
      const state = useAuthStore.getState()
      if (!state.token || !state.user) {
        navigate('/login', { replace: true, state: { from: location.pathname } })
      } else {
        setChecking(false)
      }
    }

    verifyAuth()

    return () => {
      mounted = false
    }
  }, []) // Only run once on mount

  // Show loading while checking or loading
  if (checking || isLoading || !isInitialized) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  // If we still don't have user after checking, don't render (will redirect)
  if (!user || !token) {
    return null
  }

  return children
}

