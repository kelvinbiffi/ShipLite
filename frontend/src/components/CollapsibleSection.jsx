export default function CollapsibleSection({ 
  title, 
  isOpen, 
  onToggle, 
  children, 
  summary,
  stepNumber,
  isCompleted,
  canOpen = true
}) {
  return (
    <div className="mb-6">
      <button
        type="button"
        onClick={canOpen ? onToggle : undefined}
        disabled={!canOpen}
        className={`w-full flex items-center justify-between p-4 rounded-lg border-2 transition-all ${
          canOpen ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'
        } ${
          isOpen
            ? 'border-blue-500 bg-blue-50'
            : isCompleted
            ? 'border-green-200 bg-green-50 hover:border-green-300 hover:shadow-sm'
            : canOpen
            ? 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
            : 'border-gray-200 bg-gray-50'
        }`}
      >
        <div className="flex items-center space-x-3 flex-1 text-left">
          <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-semibold ${
            isCompleted
              ? 'bg-green-500 text-white'
              : isOpen
              ? 'bg-blue-500 text-white'
              : 'bg-gray-200 text-gray-600'
          }`}>
            {isCompleted ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              stepNumber
            )}
          </div>
          <div className="flex-1">
            <h3 className={`font-semibold ${
              isOpen ? 'text-blue-900' : isCompleted ? 'text-green-900' : 'text-gray-900'
            }`}>
              {title}
            </h3>
            {!isOpen && summary && (
              <p className="text-sm text-gray-600 mt-1">{summary}</p>
            )}
          </div>
        </div>
        <svg
          className={`w-5 h-5 transition-transform ${
            isOpen ? 'transform rotate-180' : ''
          } ${isOpen ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-400'}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {isOpen && (
        <div className="mt-4 p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
          {children}
        </div>
      )}
    </div>
  )
}

