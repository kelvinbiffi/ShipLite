import { useNavigate } from 'react-router-dom'
import { useLabels } from '../hooks/useLabels'
import Button from '../components/Button'
import Card from '../components/Card'

export default function LabelsListPage() {
  const navigate = useNavigate()
  const { data: labels = [], isLoading: loading, error, refetch } = useLabels()

  const handleViewLabel = (labelUrl) => {
    if (labelUrl) {
      window.open(labelUrl, '_blank')
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  if (loading) {
    return (
      <div className="px-4 sm:px-0">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-500">Loading labels...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="px-4 sm:px-0">
        <Card>
          <div className="text-center py-12">
            <p className="text-red-600">Failed to load labels</p>
            <Button onClick={() => refetch()} className="mt-4">
              Retry
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  if (labels.length === 0) {
    return (
      <div className="px-4 sm:px-0">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">My Shipping Labels</h2>
            <p className="text-gray-600">View and manage your shipping labels</p>
          </div>
          <Button onClick={() => navigate('/labels/new')} size="lg">
            + Create New Label
          </Button>
        </div>
        <Card>
          <div className="text-center py-16">
            <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No labels yet</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Get started by creating your first shipping label. You can save addresses for quick access later.
            </p>
            <Button onClick={() => navigate('/labels/new')} size="lg">
              <svg className="w-5 h-5 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create Your First Label
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="px-4 sm:px-0">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-1">My Shipping Labels</h2>
          <p className="text-gray-600">View and manage your shipping labels</p>
        </div>
        <Button onClick={() => navigate('/labels/new')} size="lg">
          + Create New Label
        </Button>
      </div>

      <div className="grid gap-4">
        {labels.map((label) => (
          <Card key={label.id} className="hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {label.from_city}, {label.from_state} → {label.to_city}, {label.to_state}
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 text-xs font-semibold bg-blue-100 text-blue-800 rounded-full">
                    {label.carrier} {label.service}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-gray-500 mb-1">From</p>
                    <p className="text-gray-900 font-medium">{label.from_name}</p>
                    <p className="text-gray-600">{label.from_street1}, {label.from_city}, {label.from_state} {label.from_zip}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 mb-1">To</p>
                    <p className="text-gray-900 font-medium">{label.to_name}</p>
                    <p className="text-gray-600">{label.to_street1}, {label.to_city}, {label.to_state} {label.to_zip}</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center space-x-6 text-sm text-gray-600">
                  <div>
                    <span className="font-medium text-gray-700">Tracking:</span> {label.tracking_code || 'N/A'}
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Created:</span> {formatDate(label.created_at)}
                  </div>
                </div>
              </div>
              <div className="ml-6">
                <Button
                  onClick={() => handleViewLabel(label.easypost_label_url)}
                  disabled={!label.easypost_label_url}
                  size="md"
                >
                  {label.easypost_label_url ? (
                    <>
                      <svg className="w-4 h-4 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      View / Print
                    </>
                  ) : (
                    'No Label'
                  )}
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

