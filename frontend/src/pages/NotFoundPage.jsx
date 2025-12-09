import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import Button from '../components/Button'
import Card from '../components/Card'

export default function NotFoundPage() {
  const { user } = useAuthStore()
  const isAuthenticated = !!user

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Card className="text-center">
          <div className="py-12">
            <div className="mb-6">
              <h1 className="text-9xl font-bold text-blue-600 mb-4">404</h1>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">Page Not Found</h2>
              <p className="text-gray-600 mb-8">
                The page you're looking for doesn't exist or has been moved.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {isAuthenticated ? (
                <>
                  <Button onClick={() => window.location.href = '/labels'} size="lg">
                    Go to My Labels
                  </Button>
                  <Button variant="secondary" onClick={() => window.location.href = '/labels/new'} size="lg">
                    Create New Label
                  </Button>
                </>
              ) : (
                <>
                  <Button onClick={() => window.location.href = '/login'} size="lg">
                    Go to Login
                  </Button>
                  <Button variant="secondary" onClick={() => window.location.href = '/register'} size="lg">
                    Create Account
                  </Button>
                </>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

